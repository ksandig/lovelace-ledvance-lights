import {css} from "lit";
export const sliderStyles=css`
 input[type=range]{appearance:none;width:100%;height:14px;margin:6px 0;border-radius:12px;background:var(--track);box-shadow:inset 0 0 0 1px #8885;cursor:pointer}
 input[type=range]::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border:3px solid white;border-radius:50%;background:#666;box-shadow:0 1px 5px #0008}
 input[type=range]::-moz-range-thumb{width:18px;height:18px;border:3px solid white;border-radius:50%;background:#666;box-shadow:0 1px 5px #0008}

 input[type=range]:disabled{opacity:.5;cursor:default}
 input[type=range]:focus-visible{outline:2px solid var(--primary-color);outline-offset:4px}
`;
