/**
 * DOM工具库 - 《人生如卷》
 * version: v1.0 (最终版)
 * 提供跨浏览器兼容的DOM操作函数
 */

'use strict';

/**
 * 安全查询选择器
 * @param {string} selector - CSS选择器
 * @param {HTMLElement} [parent=document] - 父元素
 * @returns {HTMLElement|null}
 */
export function $(selector, parent = document) {
    return parent.querySelector(selector);
}

/**
 * 安全查询选择器（返回所有匹配元素）
 * @param {string} selector - CSS选择器
 * @param {HTMLElement} [parent=document] - 父元素
 * @returns {HTMLElement[]}
 */
export function $$(selector, parent = document) {
    return Array.from(parent.querySelectorAll(selector));
}

/**
 * 创建DOM元素
 * @param {string} tag - 标签名
 * @param {Object} [attrs={}] - 属性对象
 * @param {string|Node|Node[]} [children] - 子元素
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, children) {
    const el = document.createElement(tag);
    
    // 设置属性
    Object.entries(attrs).forEach(([key, value]) => {
        if (key === 'className') {
            el.className = value;
        } else if (key === 'textContent') {
            el.textContent = value;
        } else if (key === 'innerHTML') {
            el.innerHTML = value;
        } else if (key.startsWith('on')) {
            const event = key.slice(2).toLowerCase();
            el.addEventListener(event, value);
        } else if (key === 'style' && typeof value === 'object') {
            Object.assign(el.style, value);
        } else {
            el.setAttribute(key, value);
        }
    });
    
    // 添加子元素
    if (children) {
        if (Array.isArray(children)) {
            children.forEach(child => {
                if (child instanceof Node) {
                    el.appendChild(child);
                } else if (typeof child === 'string') {
                    el.appendChild(document.createTextNode(child));
                }
            });
        } else if (children instanceof Node) {
            el.appendChild(children);
        } else if (typeof children === 'string') {
            el.textContent = children;
        }
    }
    
    return el;
}

/**
 * 添加CSS类（支持多个）
 * @param {HTMLElement} el - 目标元素
 * @param {string|string[]} className - 类名（或多个）
 */
export function addClass(el, className) {
    if (Array.isArray(className)) {
        el.classList.add(...className);
    } else {
        el.classList.add(className);
    }
}

/**
 * 移除CSS类（支持多个）
 * @param {HTMLElement} el - 目标元素
 * @param {string|string[]} className - 类名（或多个）
 */
export function removeClass(el, className) {
    if (Array.isArray(className)) {
        el.classList.remove(...className);
    } else {
        el.classList.remove(className);
    }
}

/**
 * 切换CSS类
 * @param {HTMLElement} el - 目标元素
 * @param {string} className - 类名
 * @param {boolean} [force] - 强制添加/移除
 */
export function toggleClass(el, className, force) {
    if (force !== undefined) {
        if (force) {
            el.classList.add(className);
        } else {
            el.classList.remove(className);
        }
    } else {
        el.classList.toggle(className);
    }
}

/**
 * 检查是否有CSS类
 * @param {HTMLElement} el - 目标元素
 * @param {string} className - 类名
 * @returns {boolean}
 */
export function hasClass(el, className) {
    return el.classList.contains(className);
}

/**
 * 设置CSS样式（支持多个）
 * @param {HTMLElement} el - 目标元素
 * @param {string|Object} prop - 属性名或属性对象
 * @param {string} [value] - 属性值（当prop为字符串时）
 */
export function setStyle(el, prop, value) {
    if (typeof prop === 'object') {
        Object.assign(el.style, prop);
    } else {
        el.style[prop] = value;
    }
}

/**
 * 获取CSS自定义属性值
 * @param {HTMLElement} [el=document.documentElement] - 目标元素
 * @param {string} prop - 属性名（含--前缀）
 * @returns {string}
 */
export function getCSSVariable(prop, el = document.documentElement) {
    return getComputedStyle(el).getPropertyValue(prop).trim();
}

/**
 * 设置CSS自定义属性值
 * @param {HTMLElement} [el=document.documentElement] - 目标元素
 * @param {string} prop - 属性名（含--前缀）
 * @param {string} value - 属性值
 */
export function setCSSVariable(prop, value, el = document.documentElement) {
    el.style.setProperty(prop, value);
}

/**
 * 检查元素是否在视口中
 * @param {HTMLElement} el - 目标元素
 * @param {number} [threshold=0] - 阈值（0-1）
 * @returns {boolean}
 */
export function isInViewport(el, threshold = 0) {
    const rect = el.getBoundingClientRect();
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    const viewWidth = window.innerWidth || document.documentElement.clientWidth;
    
    const verticalVisible = rect.top < viewHeight * (1 - threshold) && rect.bottom > viewHeight * threshold;
    const horizontalVisible = rect.left < viewWidth * (1 - threshold) && rect.right > viewWidth * threshold;
    
    return verticalVisible && horizontalVisible;
}

/**
 * 平滑滚动到指定位置
 * @param {HTMLElement} el - 目标元素
 * @param {Object} [options={}] - 选项
 * @param {number} [options.duration=600] - 时长（ms）
 * @param {string} [options.easing='easeInOutCubic'] - 缓动函数
 */
export function smoothScrollTo(el, options = {}) {
    const { duration = 600, easing = 'easeInOutCubic' } = options;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 获取元素相对于文档的位置
 * @param {HTMLElement} el - 目标元素
 * @returns {{x: number, y: number}}
 */
export function getOffset(el) {
    const rect = el.getBoundingClientRect();
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    return {
        x: rect.left + scrollLeft,
        y: rect.top + scrollTop
    };
}

/**
 * 设置元素属性（安全方式）
 * @param {HTMLElement} el - 目标元素
 * @param {string} attr - 属性名
 * @param {string} value - 属性值
 */
export function setAttr(el, attr, value) {
    el.setAttribute(attr, value);
}

/**
 * 获取元素属性
 * @param {HTMLElement} el - 目标元素
 * @param {string} attr - 属性名
 * @returns {string|null}
 */
export function getAttr(el, attr) {
    return el.getAttribute(attr);
}

/**
 * 移除元素属性
 * @param {HTMLElement} el - 目标元素
 * @param {string} attr - 属性名
 */
export function removeAttr(el, attr) {
    el.removeAttribute(attr);
}

/**
 * 显示元素
 * @param {HTMLElement} el - 目标元素
 */
export function show(el) {
    el.style.display = '';
    el.style.visibility = 'visible';
}

/**
 * 隐藏元素
 * @param {HTMLElement} el - 目标元素
 */
export function hide(el) {
    el.style.display = 'none';
    el.style.visibility = 'hidden';
}

/**
 * 切换元素显示/隐藏
 * @param {HTMLElement} el - 目标元素
 */
export function toggle(el) {
    if (el.style.display === 'none') {
        show(el);
    } else {
        hide(el);
    }
}

/**
 * 淡入元素
 * @param {HTMLElement} el - 目标元素
 * @param {number} [duration=400] - 时长（ms）
 * @param {Function} [callback] - 完成回调
 */
export function fadeIn(el, duration = 400, callback) {
    el.style.opacity = '0';
    el.style.display = '';
    el.style.visibility = 'visible';
    
    const start = performance.now();
    
    function animate(time) {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        
        el.style.opacity = String(progress);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            el.style.opacity = '1';
            if (callback) callback();
        }
    }
    
    requestAnimationFrame(animate);
}

/**
 * 淡出元素
 * @param {HTMLElement} el - 目标元素
 * @param {number} [duration=400] - 时长（ms）
 * @param {Function} [callback] - 完成回调
 */
export function fadeOut(el, duration = 400, callback) {
    const start = performance.now();
    const startOpacity = parseFloat(el.style.opacity) || 1;
    
    function animate(time) {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        
        el.style.opacity = String(startOpacity * (1 - progress));
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            el.style.opacity = String(startOpacity);
            if (callback) callback();
        }
    }
    
    requestAnimationFrame(animate);
}

/**
 * 防抖函数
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
 * 节流函数
 * @param {Function} fn - 目标函数
 * @param {number} [interval=300] - 间隔（ms）
 * @returns {Function}
 */
export function throttle(fn, interval = 300) {
    let lastTime = 0;
    
    return function (...args) {
        const now = Date.now();
        
        if (now - lastTime >= interval) {
            fn.apply(this, args);
            lastTime = now;
        }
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

// 导出所有函数
export default {
    $,
    $$,
    createElement,
    addClass,
    removeClass,
    toggleClass,
    hasClass,
    setStyle,
    getCSSVariable,
    setCSSVariable,
    isInViewport,
    smoothScrollTo,
    getOffset,
    setAttr,
    getAttr,
    removeAttr,
    show,
    hide,
    toggle,
    fadeIn,
    fadeOut,
    debounce,
    throttle,
    wait
};
