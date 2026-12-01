// The page root's overscroll-behavior-x is held by live boards (ref-counted) so a swipe never navigates history.
import { describe, expect, it, vi } from 'vitest';
vi.mock('../../src/render/stage', () => ({ GRID: 24 }));
import { Interaction } from '../../src/interact/controller';
import { Store } from '../../src/store';
import type { Stage } from '../../src/render/stage';

describe('Interaction history swipe', () => {
  function make() {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const stage = {
      onFrame: () => () => {},
      requestFrame: () => {},
      overlay: { setSelection: () => {}, setHover: () => {}, setGuides: () => {}, setMarquee: () => {} },
      cam: { scale: 1 },
    } as unknown as Stage;
    return { host, it_: new Interaction(host, stage, new Store(), { guides: false, grid: false } as never) };
  }
  it('sets overscroll-behavior none on the host and holds overscroll-behavior-x on the root until disposed', () => {
    // jsdom's CSSStyleDeclaration drops the -x longhand, so the calls are observed instead of the value.
    const set = vi.spyOn(document.documentElement.style, 'setProperty');
    const del = vi.spyOn(document.documentElement.style, 'removeProperty');
    const a = make();
    const b = make();
    const host = a.host;
    expect(host.style.getPropertyValue('overscroll-behavior')).toBe('none');
    expect(set).toHaveBeenCalledWith('overscroll-behavior-x', 'none');
    expect(set).toHaveBeenCalledTimes(1);
    a.it_.dispose();
    expect(del).not.toHaveBeenCalled();
    b.it_.dispose();
    expect(del).toHaveBeenCalledWith('overscroll-behavior-x');
  });
});
