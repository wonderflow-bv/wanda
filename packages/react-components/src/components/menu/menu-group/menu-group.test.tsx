import { fireEvent, render, screen } from '@testing-library/react';

import { Menu } from '../menu';

const renderStaticMenu = () => render(
  <Menu>
    <Menu.Group label="Workspace" subtext="Shared with your team" icon="space">
      <Menu.Item value="spaces">Spaces</Menu.Item>
      <Menu.Item value="artifacts">Artifacts</Menu.Item>
    </Menu.Group>
    <Menu.Group label="Account settings" dimension="small">
      <Menu.Item value="users">Users</Menu.Item>
    </Menu.Group>
  </Menu>,
);

describe('<Menu.Group>', () => {
  test('it labels each group with its heading', () => {
    renderStaticMenu();

    const workspace = screen.getByRole('group', { name: 'Workspace' });
    const account = screen.getByRole('group', { name: 'Account settings' });

    expect(workspace.contains(screen.getByRole('menuitem', { name: 'Spaces' }))).toBe(true);
    expect(workspace.contains(screen.getByRole('menuitem', { name: 'Artifacts' }))).toBe(true);
    expect(account.contains(screen.getByRole('menuitem', { name: 'Users' }))).toBe(true);
    expect(screen.getByText('Shared with your team')).toBeTruthy();
  });

  test('a static heading is not focusable and not a menu item', () => {
    renderStaticMenu();

    const heading = screen.getByText('Workspace');

    expect(heading.closest('[tabindex]')).toBeNull();
    expect(heading.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.queryByRole('menuitem', { name: /Workspace/ })).toBeNull();
  });

  test('arrow keys move focus across groups, skipping static headings', () => {
    renderStaticMenu();

    const spaces = screen.getByRole('menuitem', { name: 'Spaces' });
    const artifacts = screen.getByRole('menuitem', { name: 'Artifacts' });
    const users = screen.getByRole('menuitem', { name: 'Users' });

    spaces.focus();
    fireEvent.keyDown(spaces, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(artifacts);
    fireEvent.keyDown(artifacts, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(users);
  });

  test('a collapsible heading shows and hides its items', () => {
    const onOpenChange = jest.fn();

    render(
      <Menu>
        <Menu.Group collapsible label="KPIs fields" onOpenChange={onOpenChange}>
          <Menu.Item value="votes-count">Votes count</Menu.Item>
        </Menu.Group>
        <Menu.Group collapsible defaultOpen={false} label="Card fields">
          <Menu.Item value="brand">Brand</Menu.Item>
        </Menu.Group>
      </Menu>,
    );

    const kpis = screen.getByRole('menuitem', { name: 'KPIs fields' });
    const cardFields = screen.getByRole('menuitem', { name: 'Card fields' });

    expect(kpis.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('group', { name: 'KPIs fields' })).toBeTruthy();
    expect(cardFields.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menuitem', { name: 'Brand' })).toBeNull();

    fireEvent.click(kpis);
    expect(kpis.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('menuitem', { name: 'Votes count' })).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(cardFields);
    expect(screen.getByRole('menuitem', { name: 'Brand' })).toBeTruthy();
  });

  test('a collapsible heading follows the controlled open prop', () => {
    const { rerender } = render(
      <Menu>
        <Menu.Group collapsible open={false} label="KPIs fields">
          <Menu.Item value="votes-count">Votes count</Menu.Item>
        </Menu.Group>
      </Menu>,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'KPIs fields' }));
    expect(screen.queryByRole('menuitem', { name: 'Votes count' })).toBeNull();

    rerender(
      <Menu>
        <Menu.Group collapsible open label="KPIs fields">
          <Menu.Item value="votes-count">Votes count</Menu.Item>
        </Menu.Group>
      </Menu>,
    );
    expect(screen.getByRole('menuitem', { name: 'Votes count' })).toBeTruthy();
  });
});
