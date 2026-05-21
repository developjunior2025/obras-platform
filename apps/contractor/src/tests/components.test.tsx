import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BudgetVarianceChart } from '../components/BudgetVarianceChart';
import { PermissionMatrix } from '../components/PermissionMatrix';

const mockData = [
  { taskName: 'Cimentación', budget: 50000, actual: 47000 },
  { taskName: 'Estructura', budget: 80000, actual: 85000 },
];

describe('BudgetVarianceChart', () => {
  it('renders without crashing', () => {
    const { container } = render(<BudgetVarianceChart data={mockData} />);
    expect(container.firstChild).toBeTruthy();
  });
});

describe('PermissionMatrix', () => {
  it('renders module rows', () => {
    render(<PermissionMatrix />);
    expect(screen.getByText('Proyectos y Obras')).toBeInTheDocument();
    expect(screen.getByText('Contabilidad')).toBeInTheDocument();
  });

  it('calls onChange when a checkbox is toggled', () => {
    const onChange = vi.fn();
    render(<PermissionMatrix onChange={onChange} />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(onChange).toHaveBeenCalled();
  });
});
