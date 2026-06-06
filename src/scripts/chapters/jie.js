/**
 * 《节》章节逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现节气选择互动
 */

'use strict';

import { $, $$, addClass, removeClass, show, hide, setStyle, getCSSVariable } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from '../core/animation.js';
import { on, off, trigger, wait, getEventPos } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 《节》章节类
 */
class JieChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-jie');
        
        /** @type {HTMLElement[]} 节气选项元素数组 */
        this.jieqiOptions = [];
        
        /** @type {string|null} 选中的节气 */
        this.selectedJieqi = null;
        
        /** @type {string[]} 节气列表 */
        this.jieqiList = ['春分', '谷雨', '白露', '大雪'];
        
        /** @type {Object} 节气对应的文化印象 */
        this.jieqiData = {
            '春分': { icon: '🌸', color: '#FFB7C5', description: '春暖花开，万物复苏' },
            '谷雨': { icon: '🌧️', color: '#87CEEB', description: '雨生百谷，滋润大地' },
            '白露': { icon: '🍂', color: '#D2691E', description: '秋高气爽，白露为霜' },
            '大雪': { icon: '❄️', color: '#FFFFFF', description: '大雪纷飞，银装素裹' }
        };
        
        /** @type {boolean} 是否已初始化 */
        this.initialized = false;
        
        /** @type {boolean} 是否正在动画中 */
        this.isAnimating = false;
        
        /** @type {InkTransition} 墨晕过渡实例 */
        this.transition = null;
    }
    
    /**
     * 初始化
     */
    init() {
        if (this.initialized) {
            return;
        }
        
        // 获取节气选项元素
        this.jieqiOptions = $$('.jieqi-option', this.container);
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[《节》] 初始化完成');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 节气选项点击事件
        this.jieqiOptions.forEach(option => {
            on(option, 'click', (e) => {
                e.preventDefault();
                this.onJieqiOptionClick(option);
            });
            
            // 键盘事件（无障碍）
            on(option, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.onJieqiOptionClick(option);
                }
            });
            
            // 设置tabindex（可聚焦）
            option.setAttribute('tabindex', '0');
        });
    }
    
    /**
     * 节气选项点击处理
     * @param {HTMLElement} option - 节气选项元素
     */
    onJieqiOptionClick(option) {
        if (this.isAnimating) {
            return;
        }
        
        const jieqi = option.dataset.jieqi;
        
        if (this.selectedJieqi === jieqi) {
            return; // 已经选中
        }
        
        console.log(`[《节》] 选择节气：${jieqi}`);
        
        this.isAnimating = true;
        
        // 取消之前选中的选项
        if (this.selectedJieqi) {
            const prevOption = this.jieqiOptions.find(opt => opt.dataset.jieqi === this.selectedJieqi);
            if (prevOption) {
                removeClass(prevOption, 'selected');
            }
        }
        
        // 标记为选中
        this.selectedJieqi = jieqi;
        addClass(option, 'selected');
        
        // 播放选中动画
        this.playSelectAnimation(option).then(() => {
            // 动画完成，触发章节切换
            setTimeout(() => {
                this.onJieqiSelected(jieqi);
            }, 1000);
        });
    }
    
    /**
     * 播放选中动画
     * @param {HTMLElement} option - 节气选项元素
     * @returns {Promise}
     */
    playSelectAnimation(option) {
        return new Promise((resolve) => {
            // 先放大再缩小（弹性效果）
            to(option, {
                scale: 1.3,
                duration: 0.3,
                ease: 'back.out(1.7)',
                onComplete: () => {
                    to(option, {
                        scale: 1,
                        duration: 0.2,
                        ease: 'power2.out',
                        onComplete: () => {
                            // 显示节气对应的文化印象
                            this.showJieqiImpression(option.dataset.jieqi);
                            resolve();
                        }
                    });
                }
            });
        });
    }
    
    /**
     * 显示节气对应的文化印象
     * @param {string} jieqi - 节气名称
     */
    showJieqiImpression(jieqi) {
        const data = this.jieqiData[jieqi];
        if (!data) {
            return;
        }
        
        // 创建印象元素
        const impression = document.createElement('div');
        impression.className = 'jieqi-impression';
        impression.innerHTML = `
            <div class="jieqi-icon">${data.icon}</div>
            <div class="jieqi-description">${data.description}</div>
        `;
        
        // 设置样式
        impression.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(253, 246, 236, 0.95);
            border: 2px solid ${data.color};
            border-radius: 16px;
            padding: 32px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            z-index: 100;
            text-align: center;
            opacity: 0;
            scale: 0.8;
        `;
        
        this.container.appendChild(impression);
        
        // 播放淡入动画
        to(impression, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: 'back.out(1.7)'
        });
        
        // 3秒后自动移除
        setTimeout(() => {
            to(impression, {
                opacity: 0,
                scale: 0.8,
                duration: 0.3,
                onComplete: () => {
                    if (impression.parentNode) {
                        impression.parentNode.removeChild(impression);
                    }
                }
            });
        }, 3000);
    }
    
    /**
     * 节气选中处理
     * @param {string} jieqi - 选中的节气
     */
    onJieqiSelected(jieqi) {
        console.log(`[《节》] 节气选择完成：${jieqi}`);
        
        // 显示文化印记【节】
        const imprint = $('#imprint-jie');
        if (imprint) {
            show(imprint);
            inkBloom(imprint, {
                duration: 1,
                onComplete: () => {
                    // 动画完成，触发章节切换
                    setTimeout(() => {
                        this.transition.start({
                            onComplete: () => {
                                trigger(document, 'chapter-change', {
                                    from: 'jie',
                                    to: 'shanhe'
                                });
                                
                                setTimeout(() => {
                                    this.transition.reverse();
                                }, 200);
                            }
                        });
                    }, 2000);
                }
            });
        }
    }
    
    /**
     * 播放进入动画
     * @returns {Promise}
     */
    playEnterAnimation() {
        return new Promise((resolve) => {
            // 重置状态
            set(this.container, {
                opacity: 0,
                display: 'block'
            });
            
            // 节气选项逐个淡入
            const tl = timeline();
            
            this.jieqiOptions.forEach((option, index) => {
                tl.add(
                    fadeUp(option, { delay: index * 0.2 }),
                    index * 0.4
                );
            });
            
            tl.play();
            
            // 淡入章节
            to(this.container, {
                opacity: 1,
                duration: 1,
                ease: 'power2.out',
                onComplete: () => {
                    resolve();
                }
            });
        });
    }
    
    /**
     * 播放离开动画
     * @returns {Promise}
     */
    playExitAnimation() {
        return new Promise((resolve) => {
            to(this.container, {
                opacity: 0,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    set(this.container, { display: 'none' });
                    resolve();
                }
            });
        });
    }
    
    /**
     * 销毁（清理事件监听器、定时器等）
     */
    destroy() {
        // 移除事件监听器
        this.jieqiOptions.forEach(option => {
            off(option, 'click');
            off(option, 'keydown');
        });
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[《节》] 已销毁');
    }
}

/**
 * 创建《节》章节实例（工厂函数）
 * @returns {JieChapter}
 */
export function createJieChapter() {
    return new JieChapter();
}

/**
 * 默认《节》章节实例
 */
let defaultJieChapter = null;

/**
 * 获取默认《节》章节实例
 * @returns {JieChapter}
 */
export function getDefaultJieChapter() {
    if (!defaultJieChapter) {
        defaultJieChapter = new JieChapter();
    }
    
    return defaultJieChapter;
}

/**
 * 销毁默认《节》章节实例
 */
export function destroyDefaultJieChapter() {
    if (defaultJieChapter) {
        defaultJieChapter.destroy();
        defaultJieChapter = null;
    }
}

// 导出
export default JieChapter;
export { JieChapter };
