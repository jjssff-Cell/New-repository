/**
 * 事件管理库 - 《人生如卷》
 * version: v1.0 (最终版)
 * 提供节流、防抖、事件委托等工具函数
 */

'use strict';

/**
 * 节流函数（确保一定时间内只执行一次）
 * @param {Function} fn - 目标函数
 * @param {number} [interval=300] - 间隔（ms）
 * @returns {Function}
 */
export function throttle(fn, interval = 300) {
    let lastTime = 0;
    let timer = null;
    
    return function (...args) {
        const now = Date.now();
        const remaining = interval - (now - lastTime);
        
        if (remaining <= 0) {
            if (timer) {
                clearTimeout(timer);
                timer = null;
            }
            lastTime = now;
            fn.apply(this, args);
        } else if (!timer) {
            timer = setTimeout(() => {
                lastTime = Date.now();
                timer = null;
                fn.apply(this, args);
            }, remaining);
        }
    };
}

/**
 * 防抖函数（确保一定时间内没有再次调用才执行）
 * @param {Function} fn - 目标函数
 * @param {number} [delay=300] - 延迟（ms）
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
    let timer = null;
    
    return function (...args) {
        if (timer) clearTimeout(timer);
        
        timer = setTimeout(() => {
            fn.apply(this, args);
            timer = null;
        }, delay);
    };
}

/**
 * 只执行一次
 * @param {Function} fn - 目标函数
 * @returns {Function}
 */
export function once(fn) {
    let called = false;
    let result;
    
    return function (...args) {
        if (!called) {
            called = true;
            result = fn.apply(this, args);
        }
        return result;
    };
}

/**
 * 等待指定时间
 * @param {number} ms - 毫秒数
 * @returns {Promise}
 */
export function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 添加事件监听器（支持委托）
 * @param {HTMLElement|string} target - 目标元素或选择器
 * @param {string} eventType - 事件类型
 * @param {string|Function} selectorOrHandler - 选择器（委托）或处理函数
 * @param {Function} [handler] - 处理函数（委托模式）
 * @param {Object} [options] - 选项
 */
export function on(target, eventType, selectorOrHandler, handler, options) {
    let el;
    
    // 解析目标元素
    if (typeof target === 'string') {
        el = document.querySelector(target);
    } else {
        el = target;
    }
    
    if (!el) {
        console.warn(`事件目标不存在:`, target);
        return;
    }
    
    // 判断是否为委托模式
    if (typeof selectorOrHandler === 'string' && handler) {
        // 委托模式：selectorOrHandler是选择器，handler是处理函数
        const selector = selectorOrHandler;
        
        el.addEventListener(eventType, (e) => {
            const delegateTarget = e.target.closest(selector);
            
            if (delegateTarget && el.contains(delegateTarget)) {
                handler.call(delegateTarget, e);
            }
        }, options);
    } else if (typeof selectorOrHandler === 'function') {
        // 直接模式：selectorOrHandler是处理函数
        el.addEventListener(eventType, selectorOrHandler, handler); // handler作为options
    }
}

/**
 * 移除事件监听器
 * @param {HTMLElement|string} target - 目标元素或选择器
 * @param {string} eventType - 事件类型
 * @param {Function} handler - 处理函数
 * @param {Object} [options] - 选项
 */
export function off(target, eventType, handler, options) {
    let el;
    
    if (typeof target === 'string') {
        el = document.querySelector(target);
    } else {
        el = target;
    }
    
    if (el) {
        el.removeEventListener(eventType, handler, options);
    }
}

/**
 * 触发自定义事件
 * @param {HTMLElement|string} target - 目标元素或选择器
 * @param {string} eventType - 事件类型
 * @param {Object} [detail] - 事件数据
 */
export function trigger(target, eventType, detail) {
    let el;
    
    if (typeof target === 'string') {
        el = document.querySelector(target);
    } else {
        el = target;
    }
    
    if (el) {
        const event = new CustomEvent(eventType, {
            detail,
            bubbles: true,
            cancelable: true
        });
        el.dispatchEvent(event);
    }
}

/**
 * 监听过渡/动画结束事件（自动移除监听器）
 * @param {HTMLElement} el - 目标元素
 * @param {Function} handler - 处理函数
 */
export function onTransitionEnd(el, handler) {
    const events = ['transitionend', 'webkitTransitionEnd'];
    
    function wrappedHandler(e) {
        if (e.target === el) {
            handler(e);
            events.forEach(evt => el.removeEventListener(evt, wrappedHandler));
        }
    }
    
    events.forEach(evt => el.addEventListener(evt, wrappedHandler));
}

/**
 * 监听动画结束事件（自动移除监听器）
 * @param {HTMLElement} el - 目标元素
 * @param {Function} handler - 处理函数
 */
export function onAnimationEnd(el, handler) {
    const events = ['animationend', 'webkitAnimationEnd'];
    
    function wrappedHandler(e) {
        if (e.target === el) {
            handler(e);
            events.forEach(evt => el.removeEventListener(evt, wrappedHandler));
        }
    }
    
    events.forEach(evt => el.addEventListener(evt, wrappedHandler));
}

/**
 * 获取触摸/鼠标事件的位置
 * @param {Event} e - 事件对象
 * @returns {{x: number, y: number}}
 */
export function getEventPos(e) {
    if (e.touches && e.touches.length > 0) {
        return {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
    } else if (e.changedTouches && e.changedTouches.length > 0) {
        return {
            x: e.changedTouches[0].clientX,
            y: e.changedTouches[0].clientY
        };
    } else {
        return {
            x: e.clientX,
            y: e.clientY
        };
    }
}

/**
 * 检查是否支持触摸事件
 * @returns {boolean}
 */
export function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * 检查是否偏好减少运动
 * @returns {boolean}
 */
export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 检查是否高对比度模式
 * @returns {boolean}
 */
export function prefersHighContrast() {
    return window.matchMedia('(prefers-contrast: high)').matches;
}

/**
 * 监听偏好变化
 * @param {string} mediaQuery - 媒体查询字符串
 * @param {Function} callback - 回调函数
 * @returns {MediaQueryList}
 */
export function watchPreference(mediaQuery, callback) {
    const mql = window.matchMedia(mediaQuery);
    
    if (mql.addEventListener) {
        mql.addEventListener('change', callback);
    } else {
        // 兼容旧浏览器
        mql.addListener(callback);
    }
    
    return mql;
}

// 导出所有函数
export default {
    throttle,
    debounce,
    once,
    wait,
    on,
    off,
    trigger,
    onTransitionEnd,
    onAnimationEnd,
    getEventPos,
    isTouchDevice,
    prefersReducedMotion,
    prefersHighContrast,
    watchPreference
};
