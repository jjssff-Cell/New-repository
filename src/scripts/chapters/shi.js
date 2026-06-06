/**
 * 《诗》章节逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现诗句收集互动
 */

'use strict';

import { $, $$, addClass, removeClass, show, hide, setStyle } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from '../core/animation.js';
import { on, off, trigger, wait, getEventPos } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 《诗》章节类
 */
class ShiChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-shi');
        
        /** @type {HTMLElement[]} 诗句元素数组 */
        this.poemLines = [];
        
        /** @type {number} 已收集诗句数量 */
        this.collectedCount = 0;
        
        /** @type {string[]} 需要收集的诗句 */
        this.targetPoems = ['春风', '明月', '故乡', '山河'];
        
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
        
        // 获取诗句元素
        this.poemLines = $$('.poem-line', this.container);
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[《诗》] 初始化完成');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 诗句点击事件
        this.poemLines.forEach(line => {
            on(line, 'click', (e) => {
                e.preventDefault();
                this.onPoemLineClick(line);
            });
            
            // 键盘事件（无障碍）
            on(line, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.onPoemLineClick(line);
                }
            });
            
            // 设置tabindex（可聚焦）
            line.setAttribute('tabindex', '0');
        });
    }
    
    /**
     * 诗句点击处理
     * @param {HTMLElement} line - 诗句元素
     */
    onPoemLineClick(line) {
        if (this.isAnimating) {
            return;
        }
        
        const poem = line.dataset.poem;
        const isCollected = line.dataset.collected === 'true';
        
        if (isCollected) {
            return; // 已经收集过了
        }
        
        console.log(`[《诗》] 收集诗句：${poem}`);
        
        this.isAnimating = true;
        
        // 标记为已收集
        line.dataset.collected = 'true';
        addClass(line, 'collected');
        
        // 播放收集动画
        this.playCollectAnimation(line).then(() => {
            this.collectedCount++;
            
            // 检查是否全部收集完成
            if (this.collectedCount >= this.targetPoems.length) {
                this.onAllPoemsCollected();
            } else {
                this.isAnimating = false;
            }
        });
    }
    
    /**
     * 播放收集动画
     * @param {HTMLElement} line - 诗句元素
     * @returns {Promise}
     */
    playCollectAnimation(line) {
        return new Promise((resolve) => {
            // 诗句变亮 + 放大
            to(line, {
                scale: 1.2,
                duration: 0.3,
                ease: 'back.out(1.7)',
                onComplete: () => {
                    // 飞到小舟旁
                    const boat = $('.boat-container');
                    if (boat) {
                        const boatRect = boat.getBoundingClientRect();
                        const lineRect = line.getBoundingClientRect();
                        
                        const deltaX = boatRect.left + boatRect.width / 2 - (lineRect.left + lineRect.width / 2);
                        const deltaY = boatRect.top + boatRect.height / 2 - (lineRect.top + lineRect.height / 2);
                        
                        to(line, {
                            x: deltaX,
                            y: deltaY,
                            scale: 0.5,
                            opacity: 0.5,
                            duration: 0.5,
                            ease: 'power2.inOut',
                            onComplete: () => {
                                resolve();
                            }
                        });
                    } else {
                        resolve();
                    }
                }
            });
        });
    }
    
    /**
     * 所有诗句收集完成处理
     */
    onAllPoemsCollected() {
        console.log('[《诗》] 所有诗句收集完成！');
        
        // 诗句飞到画面中央组合
        this.playPoemsCombineAnimation().then(() => {
            // 显示文化印记【诗】
            const imprint = $('#imprint-shi');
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
                                        from: 'shi',
                                        to: 'jie'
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
        });
    }
    
    /**
     * 播放诗句组合动画
     * @returns {Promise}
     */
    playPoemsCombineAnimation() {
        return new Promise((resolve) => {
            const collectedLines = this.poemLines.filter(line => line.dataset.collected === 'true');
            
            // 计算中央位置
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            
            const tl = timeline();
            
            collectedLines.forEach((line, index) => {
                const targetX = centerX - 100 + index * 50;
                const targetY = centerY;
                
                tl.to(line, {
                    x: targetX - line.getBoundingClientRect().left,
                    y: targetY - line.getBoundingClientRect().top,
                    scale: 1.5,
                    duration: 0.8,
                    ease: 'power2.inOut'
                }, index * 0.2);
            });
            
            tl.play();
            
            // 等待动画完成
            setTimeout(() => {
                resolve();
            }, 1500);
        });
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
            
            // 圆月旋转动画
            const moonBody = $('.moon-body');
            if (moonBody) {
                moonRotate(moonBody);
            }
            
            // 萤火虫动画
            const fireflies = $$('.firefly', this.container);
            if (fireflies.length > 0) {
                fireflyDance(fireflies);
            }
            
            // 诗句漂浮动画
            this.poemLines.forEach((line, index) => {
                // 重置状态
                set(line, {
                    opacity: 0.5,
                    y: 0
                });
                
                // 漂浮动画
                to(line, {
                    y: -15,
                    duration: 2 + Math.random() * 2,
                    repeat: -1,
                    yoyo: true,
                    ease: 'power1.inOut',
                    delay: index * 0.5
                });
            });
            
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
        this.poemLines.forEach(line => {
            off(line, 'click');
            off(line, 'keydown');
        });
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[《诗》] 已销毁');
    }
}

/**
 * 创建《诗》章节实例（工厂函数）
 * @returns {ShiChapter}
 */
export function createShiChapter() {
    return new ShiChapter();
}

/**
 * 默认《诗》章节实例
 */
let defaultShiChapter = null;

/**
 * 获取默认《诗》章节实例
 * @returns {ShiChapter}
 */
export function getDefaultShiChapter() {
    if (!defaultShiChapter) {
        defaultShiChapter = new ShiChapter();
    }
    
    return defaultShiChapter;
}

/**
 * 销毁默认《诗》章节实例
 */
export function destroyDefaultShiChapter() {
    if (defaultShiChapter) {
        defaultShiChapter.destroy();
        defaultShiChapter = null;
    }
}

// 导出
export default ShiChapter;
export { ShiChapter };
