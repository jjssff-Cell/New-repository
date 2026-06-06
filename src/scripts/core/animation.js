/**
 * 动画工具库 - 《人生如卷》
 * version: v1.0 (最终版)
 * 封装GSAP，提供统一动画接口
 */

'use strict';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// 注册GSAP插件
gsap.registerPlugin(ScrollTrigger);

/**
 * 默认配置
 */
const DEFAULT_DURATION = 0.6; // 秒
const DEFAULT_EASE = 'power2.out';

/**
 * 缓动函数映射（使用CSS变量）
 */
const EASE_MAP = {
    'ease-ink': 'power2.inOut',
    'ease-brush': 'back.out(1.7)',
    'ease-flow': 'power1.inOut',
    'ease-unfold': 'power3.inOut',
    'ease-mo': 'elastic.out(1, 0.3)',
    'linear': 'none'
};

/**
 * 获取缓动函数
 * @param {string} ease - 缓动名称
 * @returns {string}
 */
function getEase(ease) {
    return EASE_MAP[ease] || ease || DEFAULT_EASE;
}

/**
 * 淡入动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @param {number} [options.duration=0.6] - 时长（秒）
 * @param {string} [options.ease='power2.out'] - 缓动函数
 * @param {number} [options.delay=0] - 延迟（秒）
 * @param {Function} [options.onComplete] - 完成回调
 * @returns {gsap.core.Tween}
 */
export function fadeIn(target, options = {}) {
    const { duration = DEFAULT_DURATION, ease = DEFAULT_EASE, delay = 0, onComplete } = options;
    
    return gsap.to(target, {
        opacity: 1,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 淡出动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function fadeOut(target, options = {}) {
    const { duration = DEFAULT_DURATION, ease = DEFAULT_EASE, delay = 0, onComplete } = options;
    
    return gsap.to(target, {
        opacity: 0,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 向上淡入动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function fadeUp(target, options = {}) {
    const { duration = DEFAULT_DURATION, ease = DEFAULT_EASE, delay = 0, distance = 30, onComplete } = options;
    
    // 设置初始状态
    gsap.set(target, { opacity: 0, y: distance });
    
    return gsap.to(target, {
        opacity: 1,
        y: 0,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 向左滑入动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function slideLeft(target, options = {}) {
    const { duration = DEFAULT_DURATION, ease = DEFAULT_EASE, delay = 0, distance = 50, onComplete } = options;
    
    // 设置初始状态
    gsap.set(target, { opacity: 0, x: distance });
    
    return gsap.to(target, {
        opacity: 1,
        x: 0,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 缩放动画（墨韵晕染）
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function inkBloom(target, options = {}) {
    const { duration = DEFAULT_DURATION, ease = 'ease-brush', delay = 0, scale = 0.8, onComplete } = options;
    
    // 设置初始状态
    gsap.set(target, { opacity: 0, scale });
    
    return gsap.to(target, {
        opacity: 1,
        scale: 1,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 印章盖印动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function sealStamp(target, options = {}) {
    const { duration = 0.4, ease = 'ease-mo', delay = 0, onComplete } = options;
    
    // 设置初始状态
    gsap.set(target, { opacity: 0, scale: 1.2, rotation: -5 });
    
    return gsap.to(target, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 脉冲动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function pulse(target, options = {}) {
    const { duration = 3, ease = 'power1.inOut', delay = 0, repeat = -1, yoyo = true, onComplete } = options;
    
    return gsap.to(target, {
        scale: 1.015,
        duration: duration / 2,
        ease: getEase(ease),
        delay,
        repeat,
        yoyo,
        onComplete
    });
}

/**
 * 沿路径运动动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object|string} path - 运动路径（GSAP motionPath或SVG路径字符串）
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function motionPath(target, path, options = {}) {
    const { duration = 4, ease = 'power1.inOut', delay = 0, onComplete } = options;
    
    return gsap.to(target, {
        motionPath: typeof path === 'string' ? { path } : path,
        duration,
        ease: getEase(ease),
        delay,
        onComplete
    });
}

/**
 * 视差滚动动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {number} speed - 速度系数（0-1）
 * @param {Object} [options={}] - 选项
 * @returns {ScrollTrigger}
 */
export function parallax(target, speed, options = {}) {
    const { scrub = true, start = 'top bottom', end = 'bottom top' } = options;
    
    return ScrollTrigger.create({
        trigger: target,
        start,
        end,
        scrub,
        onUpdate: (self) => {
            const y = self.progress * 100 * speed;
            gsap.set(target, { y });
        }
    });
}

/**
 * 时间线（序列动画）
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Timeline}
 */
export function timeline(options = {}) {
    const { defaults, ...rest } = options;
    
    return gsap.timeline({
        defaults: {
            duration: DEFAULT_DURATION,
            ease: DEFAULT_EASE,
            ...defaults
        },
        ...rest
    });
}

/**
 * 交错动画
 * @param {HTMLElement[]} targets - 目标元素数组
 * @param {Object} [options={}] - 选项
 * @param {number} [options.stagger=0.1] - 交错间隔（秒）
 * @param {Function} [animationFn=fadeUp] - 动画函数
 * @returns {gsap.core.Timeline}
 */
export function stagger(targets, options = {}, animationFn = fadeUp) {
    const { stagger = 0.1, ...animationOptions } = options;
    
    const tl = timeline();
    
    targets.forEach((target, index) => {
        const anim = animationFn(target, { ...animationOptions, delay: index * stagger });
        tl.add(anim, index * stagger);
    });
    
    return tl;
}

/**
 * 设置初始状态
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} props - 属性对象
 */
export function set(target, props) {
    gsap.set(target, props);
}

/**
 * 快速动画（to）
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} vars - 动画变量
 * @returns {gsap.core.Tween}
 */
export function to(target, vars) {
    return gsap.to(target, vars);
}

/**
 * 快速动画（from）
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} vars - 动画变量
 * @returns {gsap.core.Tween}
 */
export function from(target, vars) {
    return gsap.from(target, vars);
}

/**
 * 快速动画（fromTo）
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 * @param {Object} fromVars - 起始变量
 * @param {Object} toVars - 结束变量
 * @returns {gsap.core.Tween}
 */
export function fromTo(target, fromVars, toVars) {
    return gsap.fromTo(target, fromVars, toVars);
}

/**
 * 杀死所有动画
 * @param {HTMLElement|HTMLElement[]} target - 目标元素
 */
export function killTweensOf(target) {
    gsap.killTweensOf(target);
}

/**
 * 刷新ScrollTrigger
 */
export function refreshScrollTrigger() {
    ScrollTrigger.refresh();
}

/**
 * 获取ScrollTrigger实例
 * @returns {ScrollTrigger}
 */
export function getScrollTrigger() {
    return ScrollTrigger;
}

// 导出所有函数
export default {
    fadeIn,
    fadeOut,
    fadeUp,
    slideLeft,
    inkBloom,
    sealStamp,
    pulse,
    motionPath,
    parallax,
    timeline,
    stagger,
    set,
    to,
    from,
    fromTo,
    killTweensOf,
    refreshScrollTrigger,
    getScrollTrigger
};
