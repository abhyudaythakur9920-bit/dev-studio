import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../components/Home';
import ResumeBuilder from '../components/ResumeBuilder';
import FormBuilder from '../components/FormBuilder';

describe('UI Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('Home switches terminal tabs cleanly', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText(/Personal Brand/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText('shortcuts.md'));
    expect(screen.getByText(/Jump to Overview/i)).toBeInTheDocument();
  });

  test('ResumeBuilder switches presets, themes, and shows red error for empty GitHub input', async () => {
    render(<ResumeBuilder />);

    fireEvent.click(screen.getByText(/Full-Stack Engineer/i));
    expect(screen.getByDisplayValue('Sarah Chen')).toBeInTheDocument();

    const ivyBtn = screen.getByText('Executive Ivy');
    fireEvent.click(ivyBtn);
    expect(ivyBtn).toHaveClass('active');

    const input = screen.getByPlaceholderText(/Paste GitHub link or handle/i);
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(screen.getByText(/Fetch Profile & Repos/i));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveClass('alert-danger');
    expect(alert).toHaveTextContent(/Please enter a GitHub link or username/i);
  });

  test('FormBuilder toggles Respondent View and opens Share modal', () => {
    render(
      <MemoryRouter>
        <FormBuilder />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/Public Respondent View/i));
    expect(screen.getByText(/Live Public Form/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Share Form Link/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
