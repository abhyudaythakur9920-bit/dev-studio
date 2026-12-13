import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Navbar from '../components/Navbar';
import { WorkspaceProvider } from '../context/WorkspaceProvider';

function StorageTestHelper() {
  const [name, setName] = useLocalStorage('test_user_key', 'Guest');
  return (
    <div>
      <span data-testid="stored-name">{name}</span>
      <button onClick={() => setName('Abhyuday')}>Update</button>
    </div>
  );
}

describe('Unit Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('useLocalStorage loads initial value and saves updates', () => {
    render(<StorageTestHelper />);
    expect(screen.getByTestId('stored-name')).toHaveTextContent('Guest');

    fireEvent.click(screen.getByText('Update'));
    expect(screen.getByTestId('stored-name')).toHaveTextContent('Abhyuday');
    expect(JSON.parse(localStorage.getItem('test_user_key'))).toBe('Abhyuday');
  });

  test('Navbar renders brand title and navigation links', () => {
    render(
      <MemoryRouter>
        <WorkspaceProvider>
          <Navbar />
        </WorkspaceProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('DevStudio')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Overview/i })).toBeInTheDocument();
    expect(screen.getByText(/Resume/i)).toBeInTheDocument();
    expect(screen.getByText(/Portfolio/i)).toBeInTheDocument();
    expect(screen.getByText(/Forms/i)).toBeInTheDocument();
    expect(screen.getByText(/Overview Active/i)).toBeInTheDocument();
  });
});
