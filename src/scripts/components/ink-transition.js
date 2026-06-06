/**
 * 墨晕遮罩过渡组件 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现章节切换时的墨晕扩散/收缩动画
 */

'use strict';

import { $, addClass, removeClass, setStyle } from '../core/dom.js';
import { fadeIn, fadeOut } from '../core/animation.js';

/**
 * 墨晕过渡类
 */
class InkTransition {
    /**
     * 构造函数
     * @param {Object} [options={}] - 选项
     * @param {string} [options.overlaySelector='#ink-transition'] - 遮罩选择器
     * @param {number} [options.duration=800] - 过渡时长（ms）
     * @param {Function} [options.onStart] - 开始回调
     * @param {Function} [options.onComplete] - 完成回调
     */
    constructor(options = {}) {
        const {
            overlaySelector = '#ink-transition',
            duration = 800,
            onStart,
            onComplete
        } = options;
        
        /** @type {HTMLElement} 遮罩元素 */
        this.overlay = $(overlaySelector);
        
        /** @type {number} 过渡时长（ms） */
        this.duration = duration;
        
        /** @type {Function|null} 开始回调 */
        this.onStart = onStart || null;
        
        /** @type {Function|null} 完成回调 */
        this.onComplete = onComplete || null;
        
        /** @type {boolean} 是否正在过渡中 */
        this.isAnimating = false;
        
        // 检查遮罩元素
        if (!this.overlay) {
            console.error(`墨晕遮罩元素不存在: ${overlaySelector}`);
        }
    }
    
    /**
     * 正向过渡（墨晕扩散）
     * @param {Object} [options={}] - 选项
     * @param {Function} [options.onComplete] - 完成回调（覆盖构造函数中的回调）
     * @returns {Promise}
     */
    start(options = {}) {
        if (this.isAnimating) {
            return Promise.reject(new Error('正在过渡中'));
        }
        
        const { onComplete } = options;
        const callback = onComplete || this.onComplete;
        
        return new Promise((resolve) => {
            this.isAnimating = true;
            
            // 触发开始回调
            if (typeof this.onStart === 'function') {
                this.onStart();
            }
            
            // 重置状态
            this.overlay.classList.remove('reverse');
            this.overlay.classList.remove('active');
            
            // 强制重排
            void this.overlay.offsetWidth;
            
            // 添加active类，触发CSS动画
            this.overlay.classList.add('active');
            
            // 等待动画完成
            setTimeout(() => {
                this.isAnimating = false;
                
                // 触发完成回调
                if (typeof callback === 'function') {
                    callback();
                }
                
                resolve();
            }, this.duration);
        });
    }
    
    /**
     * 反向过渡（墨晕收缩）
     * @param {Object} [options={}] - 选项
     * @param {Function} [options.onComplete] - 完成回调（覆盖构造函数中的回调）
     * @returns {Promise}
     */
    reverse(options = {}) {
        if (this.isAnimating) {
            return Promise.reject(new Error('正在过渡中'));
        }
        
        const { onComplete } = options;
        const callback = onComplete || this.onComplete;
        
        return new Promise((resolve) => {
            this.isAnimating = true;
            
            // 触发开始回调
            if (typeof this.onStart === 'function') {
                this.onStart();
            }
            
            // 移除active，添加reverse
            this.overlay.classList.remove('active');
            this.overlay.classList.add('reverse');
            
            // 等待动画完成
            setTimeout(() => {
                this.isAnimating = false;
                
                // 清理状态
                this.overlay.classList.remove('reverse');
                
                // 触发完成回调
                if (typeof callback === 'function') {
                    callback();
                }
                
                resolve();
            }, this.duration);
        });
    }
    
    /**
     * 完整过渡序列（正向 + 回调 + 反向）
     * @param {Object} [options={}] - 选项
     * @param {Function} [options.middleCallback] - 中间回调（正向完成后、反向开始前）
     * @param {Function} [options.onComplete] - 完成回调
     * @returns {Promise}
     */
    sequence(options = {}) {
        const { middleCallback, onComplete } = options;
        
        return this.start()
            .then(() => {
                if (typeof middleCallback === 'function') {
                    return middleCallback();
                }
            })
            .then(() => {
                return this.reverse();
            })
            .then(() => {
                if (typeof onComplete === 'function') {
                    onComplete();
                }
            });
    }
    
    /**
     * 设置过渡时长
     * @param {number} duration - 时长（ms）
     */
    setDuration(duration) {
        this.duration = duration;
        
        // 更新CSS变量
        this.overlay.style.setProperty('--duration-large', `${duration}ms`);
    }
    
    /**
     * 销毁（清理事件监听器、定时器等）
     */
    destroy() {
        this.isAnimating = false;
        this.onStart = null;
        this.onComplete = null;
        
        if (this.overlay) {
            this.overlay.classList.remove('active', 'reverse');
        }
    }
}

/**
 * 创建墨晕过渡实例（工厂函数）
 * @param {Object} [options={}] - 选项
 * @returns {InkTransition}
 */
export function createInkTransition(options = {}) {
    return new InkTransition(options);
}

/**
 * 默认墨晕过渡实例
 */
let defaultInkTransition = null;

/**
 * 获取默认墨晕过渡实例
 * @param {Object} [options={}] - 选项（仅在首次调用时生效）
 * @returns {InkTransition}
 */
export function getDefaultInkTransition(options = {}) {
    if (!defaultInkTransition) {
        defaultInkTransition = new InkTransition(options);
    }
    
    return defaultInkTransition;
}

/**
 * 销毁默认墨晕过渡实例
 */
export function destroyDefaultInkTransition() {
    if (defaultInkTransition) {
        defaultInkTransition.destroy();
        defaultInkTransition = null;
    }
}

// 导出
export default InkTransition;
export { InkTransition };
