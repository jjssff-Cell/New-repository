/**
 * 文化印记组件 - 《人生如卷》
 * version: v1.0 (最终版)
 * 管理文化印记的显示、动画和交互
 */

'use strict';

import { $, addClass, removeClass, setStyle } from '../core/dom.js';
import { inkBloom, sealStamp, motionPath, set } from '../core/animation.js';

/**
 * 文化印记类
 */
class Imprint {
    /**
     * 构造函数
     * @param {string} type - 印记类型（'home'|'character'|'poem'|'ritual'|'art'|'craft'|'festival'）
     * @param {HTMLElement} [element] - DOM元素（可选，不提供则自动创建）
     * @param {Object} [options={}] - 选项
     */
    constructor(type, element, options = {}) {
        const {
            size = 'medium',
            color = 'seal-red',
            onAnimationComplete
        } = options;
        
        /** @type {string} 印记类型 */
        this.type = type;
        
        /** @type {HTMLElement} DOM元素 */
        this.el = element || this.createElement(size, color);
        
        /** @type {string} 尺寸 */
        this.size = size;
        
        /** @type {string} 颜色 */
        this.color = color;
        
        /** @type {Function|null} 动画完成回调 */
        this.onAnimationComplete = onAnimationComplete || null;
        
        /** @type {boolean} 是否已显示 */
        this.isShown = false;
        
        /** @type {boolean} 是否正在动画中 */
        this.isAnimating = false;
        
        // 初始化样式
        this.initStyle();
    }
    
    /**
     * 创建印记元素
     * @param {string} size - 尺寸
     * @param {string} color - 颜色
     * @returns {HTMLElement}
     */
    createElement(size, color) {
        const el = document.createElement('div');
        el.className = `imprint imprint-${this.type}`;
        el.textContent = this.getLabel();
        el.dataset.type = this.type;
        
        // 设置尺寸
        const sizeMap = {
            'small': { width: '60px', height: '60px', fontSize: '1.5rem' },
            'medium': { width: '80px', height: '80px', fontSize: '2rem' },
            'large': { width: '120px', height: '120px', fontSize: '3rem' }
        };
        
        const sizeStyle = sizeMap[size] || sizeMap['medium'];
        Object.assign(el.style, {
            width: sizeStyle.width,
            height: sizeStyle.height,
            fontSize: sizeStyle.fontSize
        });
        
        // 设置颜色
        if (color === 'seal-red') {
            el.style.backgroundColor = 'var(--color-seal)';
            el.style.color = 'var(--color-paper)';
        }
        
        return el;
    }
    
    /**
     * 获取印记标签文本
     * @returns {string}
     */
    getLabel() {
        const labelMap = {
            'home': '【家】',
            'character': '【字】',
            'poem': '【诗】',
            'ritual': '【礼】',
            'art': '【艺】',
            'craft': '【匠】',
            'festival': '【节】'
        };
        
        return labelMap[this.type] || '【印】';
    }
    
    /**
     * 初始化样式
     */
    initStyle() {
        // 初始状态：透明 + 缩小
        set(this.el, {
            opacity: 0,
            scale: 0.8
        });
    }
    
    /**
     * 显示印记（墨韵晕染动画）
     * @param {Object} [options={}] - 选项
     * @param {number} [options.duration=0.6] - 时长（秒）
     * @param {string} [options.ease='back.out(1.7)'] - 缓动函数
     * @param {number} [options.delay=0] - 延迟（秒）
     * @returns {gsap.core.Tween}
     */
    show(options = {}) {
        if (this.isShown || this.isAnimating) {
            return null;
        }
        
        this.isAnimating = true;
        
        const { duration = 0.6, ease = 'back.out(1.7)', delay = 0 } = options;
        
        // 确保元素可见
        this.el.style.display = 'flex';
        
        // 执行墨韵晕染动画
        const anim = inkBloom(this.el, {
            duration,
            ease,
            delay,
            onComplete: () => {
                this.isShown = true;
                this.isAnimating = false;
                
                if (typeof this.onAnimationComplete === 'function') {
                    this.onAnimationComplete(this);
                }
            }
        });
        
        return anim;
    }
    
    /**
     * 隐藏印记
     * @param {Object} [options={}] - 选项
     * @returns {gsap.core.Tween}
     */
    hide(options = {}) {
        if (!this.isShown || this.isAnimating) {
            return null;
        }
        
        this.isAnimating = true;
        
        const { duration = 0.4, ease = 'power2.in' } = options;
        
        const anim = gsap.to(this.el, {
            opacity: 0,
            scale: 0.8,
            duration,
            ease,
            onComplete: () => {
                this.isShown = false;
                this.isAnimating = false;
                this.el.style.display = 'none';
            }
        });
        
        return anim;
    }
    
    /**
     * 印章盖印动画
     * @param {Object} [options={}] - 选项
     * @returns {gsap.core.Tween}
     */
    stamp(options = {}) {
        if (this.isAnimating) {
            return null;
        }
        
        this.isAnimating = true;
        
        const { duration = 0.4, ease = 'elastic.out(1, 0.3)' } = options;
        
        // 确保元素可见
        this.el.style.display = 'flex';
        
        const anim = sealStamp(this.el, {
            duration,
            ease,
            onComplete: () => {
                this.isShown = true;
                this.isAnimating = false;
            }
        });
        
        return anim;
    }
    
    /**
     * 飞入动画（沿路径）
     * @param {Object|string} path - 运动路径
     * @param {Object} [options={}] - 选项
     * @returns {gsap.core.Tween}
     */
    flyIn(path, options = {}) {
        if (this.isAnimating) {
            return null;
        }
        
        this.isAnimating = true;
        
        const { duration = 4, ease = 'power1.inOut', delay = 0 } = options;
        
        // 确保元素可见
        this.el.style.display = 'flex';
        
        const anim = motionPath(this.el, path, {
            duration,
            ease,
            delay,
            onComplete: () => {
                this.isShown = true;
                this.isAnimating = false;
            }
        });
        
        return anim;
    }
    
    /**
     * 设置位置
     * @param {number} x - X坐标（px或%）
     * @param {number} y - Y坐标（px或%）
     */
    setPosition(x, y) {
        set(this.el, {
            x,
            y
        });
    }
    
    /**
     * 销毁（移除DOM、清理事件）
     */
    destroy() {
        this.isAnimating = false;
        this.onAnimationComplete = null;
        
        if (this.el && this.el.parentNode) {
            this.el.parentNode.removeChild(this.el);
        }
    }
}

/**
 * 创建文化印记实例（工厂函数）
 * @param {string} type - 印记类型
 * @param {Object} [options={}] - 选项
 * @returns {Imprint}
 */
export function createImprint(type, options = {}) {
    return new Imprint(type, null, options);
}

/**
 * 批量创建文化印记
 * @param {string[]} types - 印记类型数组
 * @param {Object} [options={}] - 选项
 * @returns {Imprint[]}
 */
export function createImprints(types, options = {}) {
    return types.map(type => new Imprint(type, null, options));
}

/**
 * 默认文化印记管理器
 */
let imprintManager = null;

/**
 * 获取默认文化印记管理器
 * @param {Object} [options={}] - 选项
 * @returns {Object} 管理器对象
 */
export function getImprintManager(options = {}) {
    if (!imprintManager) {
        imprintManager = {
            imprints: {},
            
            /**
             * 添加印记
             * @param {string} type - 类型
             * @param {Imprint} imprint - 印记实例
             */
            add(type, imprint) {
                this.imprints[type] = imprint;
            },
            
            /**
             * 获取印记
             * @param {string} type - 类型
             * @returns {Imprint|null}
             */
            get(type) {
                return this.imprints[type] || null;
            },
            
            /**
             * 显示所有印记
             * @param {Object} [options={}] - 选项
             */
            showAll(options = {}) {
                Object.values(this.imprints).forEach((imprint, index) => {
                    setTimeout(() => {
                        imprint.show(options);
                    }, index * 200);
                });
            },
            
            /**
             * 隐藏所有印记
             */
            hideAll() {
                Object.values(this.imprints).forEach(imprint => {
                    imprint.hide();
                });
            },
            
            /**
             * 销毁管理器
             */
            destroy() {
                Object.values(this.imprints).forEach(imprint => {
                    imprint.destroy();
                });
                this.imprints = {};
                imprintManager = null;
            }
        };
    }
    
    return imprintManager;
}

// 导出
export default Imprint;
export { Imprint };
