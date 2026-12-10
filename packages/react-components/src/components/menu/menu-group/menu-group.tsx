/*
 * Copyright 2022-2023 Wonderflow Design Team
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import clsx from 'clsx';
import {
  forwardRef, HTMLAttributes, ReactNode, useCallback, useState,
} from 'react';
import { useUIDSeed } from 'react-uid';
import { Except } from 'type-fest';

import {
  Stack, Symbol, SymbolProps, Text,
} from '@/components';

import { MenuItem } from '../menu-item/menu-item';
import * as itemStyles from '../menu-item/menu-item.module.css';
import * as styles from './menu-group.module.css';

export type MenuGroupProps = Except<HTMLAttributes<HTMLLIElement>, 'children'> & {
  /**
   * The heading of the group. Write it in sentence case.
   * It also names the group for assistive technologies.
   */
  label: ReactNode;
  /**
   * Optional supporting text shown under the heading.
   */
  subtext?: string;
  /**
   * Optional icon shown before the heading.
   */
  icon?: SymbolProps['source'];
  /**
   * Set the size of the heading. Matches the `dimension` of `Menu.Item`.
   */
  dimension?: 'small' | 'regular';
  /**
   * Let the user show and hide the items by clicking the heading.
   * When `false` (default) the heading is a static, non-focusable label.
   */
  collapsible?: boolean;
  /**
   * Initial open state of a collapsible group. Ignored when `open` is set.
   */
  defaultOpen?: boolean;
  /**
   * Controlled open state of a collapsible group.
   */
  open?: boolean;
  /**
   * Called when a collapsible group is opened or closed.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The items of the group, usually `Menu.Item` or `Menu.ItemCheckbox`.
   */
  children: ReactNode;
};

export const MenuGroup = forwardRef<HTMLLIElement, MenuGroupProps>(({
  className,
  label,
  subtext,
  icon,
  dimension = 'regular',
  collapsible = false,
  defaultOpen = true,
  open,
  onOpenChange,
  children,
  ...otherProps
}, forwardedRef) => {
  const seedID = useUIDSeed();
  const labelId = seedID('menu-group-label');
  const itemsId = seedID('menu-group-items');

  const [isUncontrolledOpen, setIsUncontrolledOpen] = useState<boolean>(defaultOpen);
  const isOpen = !collapsible || (open ?? isUncontrolledOpen);

  const toggle = useCallback(() => {
    const willOpen = !(open ?? isUncontrolledOpen);
    if (open === undefined) setIsUncontrolledOpen(willOpen);
    onOpenChange?.(willOpen);
  }, [open, isUncontrolledOpen, onOpenChange]);

  const iconSize = dimension === 'small' ? 12 : 16;

  return (
    <li
      ref={forwardedRef}
      role="none"
      className={clsx(styles.MenuGroup, className)}
      data-menu-group-dimension={dimension}
      {...otherProps}
    >
      {collapsible
        ? (
          <ul role="none" className={styles.HeaderList}>
            <MenuItem
              value={labelId}
              icon={icon}
              subtext={subtext}
              dimension={dimension}
              padding={false}
              onClick={toggle}
              aria-expanded={isOpen}
              aria-controls={itemsId}
              decoration={(
                <Symbol
                  className={styles.Chevron}
                  source={isOpen ? 'chevron-down' : 'chevron-right'}
                  dimension={iconSize}
                />
              )}
            >
              <span id={labelId}>{label}</span>
            </MenuItem>
          </ul>
        )
        : (
          // Hidden from the a11y tree: announced as the group name via aria-labelledby.
          <Stack
            as="div"
            direction="row"
            vAlign="center"
            columnGap={8}
            hPadding={16}
            vPadding={8}
            fill={false}
            className={clsx(itemStyles.ItemContent, styles.Header)}
            aria-hidden="true"
          >
            {icon && <Symbol className={itemStyles.Icon} source={icon} dimension={iconSize} />}
            <Stack direction="column">
              <span id={labelId}>{label}</span>
              {subtext && <Text variant={dimension === 'small' ? 'body-3' : 'body-2'}>{subtext}</Text>}
            </Stack>
          </Stack>
        )}
      {isOpen && (
        <ul id={itemsId} role="group" aria-labelledby={labelId} className={styles.Items}>
          {children}
        </ul>
      )}
    </li>
  );
});

MenuGroup.displayName = 'Menu.Group';
