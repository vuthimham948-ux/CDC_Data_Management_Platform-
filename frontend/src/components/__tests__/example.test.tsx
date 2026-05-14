import { render, screen } from '@testing-library/react';

describe('Example test', () => {
  it('should verify test infrastructure works', () => {
    expect(1 + 1).toBe(2);
  });

  it('should render a basic component', () => {
    render(<div>CDC Platform</div>);
    expect(screen.getByText('CDC Platform')).toBeInTheDocument();
  });
});
