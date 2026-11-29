import {describe,expect,it} from 'vitest';
import {render,screen} from '@testing-library/react';
import {ProgressBar,EmptyState} from './Shared';
describe('wellbeing UI',()=>{it('announces progress to assistive technology',()=>{render(<ProgressBar value={35}/>);expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('35')});it('displays an understandable empty state',()=>{render(<EmptyState title="Nothing logged" text="Make your first entry today."/>);expect(screen.getByText('Make your first entry today.')).toBeTruthy()})});
