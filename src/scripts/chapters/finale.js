/**
 * 终章逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现总结与分享功能
 */

'use strict';

import { $, $$, addClass, removeClass, show, hide, setStyle, getCSSVariable } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from '../core/animation.js';
import { on, off, trigger, wait, getEventPos } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 终章类
 */
class FinaleChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-finale');
        
        /** @type {HTMLElement} 分享按钮 */
        this.shareButton = $('#share-button');
        
        /** @type {HTMLElement} 重玩按钮 */
        this.replayButton = $('#replay-button');
        
        /** @type {HTMLElement} 卷轴容器 */
        this.scrollContainer = $('.finale-scroll');
        
        /** @type {Object} 收集统计 */
        this.stats = {
            poems: 0,
            jieqi: null,
            accuracy: 0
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
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[终章] 初始化完成');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 分享按钮点击事件
        if (this.shareButton) {
            on(this.shareButton, 'click', (e) => {
                e.preventDefault();
                this.onShareButtonClick();
            });
            
            // 键盘事件（无障碍）
            on(this.shareButton, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.onShareButtonClick();
                }
            });
        }
        
        // 重玩按钮点击事件
        if (this.replayButton) {
            on(this.replayButton, 'click', (e) => {
                e.preventDefault();
                this.onReplayButtonClick();
            });
            
            // 键盘事件（无障碍）
            on(this.replayButton, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.onReplayButtonClick();
                }
            });
        }
    }
    
    /**
     * 分享按钮点击处理
     */
    onShareButtonClick() {
        if (this.isAnimating) {
            return;
        }
        
        console.log('[终章] 分享按钮点击');
        
        // 生成分享内容
        const shareText = this.generateShareText();
        
        // 尝试使用Web Share API
        if (navigator.share) {
            navigator.share({
                title: '《人生如卷》 - 我的文化之旅',
                text: shareText,
                url: window.location.href
            }).then(() => {
                console.log('[终章] 分享成功');
            }).catch((error) => {
                console.error('[终章] 分享失败:', error);
                this.fallbackShare(shareText);
            });
        } else {
            // 降级方案：复制文本
            this.fallbackShare(shareText);
        }
    }
    
    /**
     * 生成分享文本
     * @returns {string}
     */
    generateShareText() {
        const { poems, jieqi, accuracy } = this.stats;
        
        let text = '我在《人生如卷》中：\n';
        text += `📜 收集了 ${poems} 句诗词\n`;
        
        if (jieqi) {
            text += `🌸 选择了 ${jieqi} 节气\n`;
        }
        
        text += `✍️ 描摹准确度：${Math.round(accuracy * 100)}%\n`;
        text += '\n快来开启你的文化之旅吧！';
        
        return text;
    }
    
    /**
     * 降级分享方案
     * @param {string} text - 分享文本
     */
    fallbackShare(text) {
        // 复制到剪贴板
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                alert('分享内容已复制到剪贴板！');
            }).catch(() => {
                this.showShareModal(text);
            });
        } else {
            this.showShareModal(text);
        }
    }
    
    /**
     * 显示分享弹窗
     * @param {string} text - 分享文本
     */
    showShareModal(text) {
        const modal = document.createElement('div');
        modal.className = 'share-modal';
        modal.innerHTML = `
            <div class="share-modal-content">
                <h3>分享《人生如卷》</h3>
                <textarea readonly>${text}</textarea>
                <button class="copy-btn">复制文本</button>
                <button class="close-btn">关闭</button>
            </div>
        `;
        
        // 设置样式
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;
        
        const content = modal.querySelector('.share-modal-content');
        content.style.cssText = `
            background: rgba(253, 246, 236, 0.98);
            border: 2px solid var(--color-ink);
            border-radius: 16px;
            padding: 32px;
            max-width: 500px;
            width: 90%;
        `;
        
        document.body.appendChild(modal);
        
        // 事件绑定
        const copyBtn = modal.querySelector('.copy-btn');
        const closeBtn = modal.querySelector('.close-btn');
        const textarea = modal.querySelector('textarea');
        
        if (copyBtn) {
            on(copyBtn, 'click', () => {
                textarea.select();
                document.execCommand('copy');
                alert('已复制到剪贴板！');
            });
        }
        
        if (closeBtn) {
            on(closeBtn, 'click', () => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            });
        }
        
        // 点击背景关闭
        on(modal, 'click', (e) => {
            if (e.target === modal) {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }
        });
    }
    
    /**
     * 重玩按钮点击处理
     */
    onReplayButtonClick() {
        if (this.isAnimating) {
            return;
        }
        
        console.log('[终章] 重玩按钮点击');
        
        // 播放过渡动画
        this.transition.start({
            onComplete: () => {
                // 重置所有章节状态
                this.resetAllChapters();
                
                // 切换到封面章节
                trigger(document, 'chapter-change', {
                    from: 'finale',
                    to: 'cover'
                });
                
                // 反向过渡
                setTimeout(() => {
                    this.transition.reverse();
                }, 200);
            }
        });
    }
    
    /**
     * 重置所有章节状态
     */
    resetAllChapters() {
        // 触发自定义事件，通知各章节重置
        trigger(document, 'reset-all-chapters');
        
        console.log('[终章] 已重置所有章节状态');
    }
    
    /**
     * 更新统计信息
     * @param {Object} stats - 统计数据
     */
    updateStats(stats) {
        this.stats = {
            ...this.stats,
            ...stats
        };
        
        // 更新UI显示
        this.updateStatsUI();
    }
    
    /**
     * 更新统计UI
     */
    updateStatsUI() {
        const statsContainer = $('.stats-container');
        if (!statsContainer) {
            return;
        }
        
        const { poems, jieqi, accuracy } = this.stats;
        
        statsContainer.innerHTML = `
            <div class="stat-item">
                <span class="stat-value">${poems}</span>
                <span class="stat-label">收藏诗句</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${jieqi || '--'}</span>
                <span class="stat-label">选择节气</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${Math.round(accuracy * 100)}%</span>
                <span class="stat-label">描摹准确度</span>
            </div>
        `;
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
            
            // 镜头拉远
            if (this.scrollContainer) {
                cameraPullback(this.scrollContainer, {
                    duration: 3,
                    onComplete: () => {
                        // 卷轴缓缓展开
                        this.playScrollUnfurlAnimation().then(() => {
                            // 文案逐句淡入
                            const textLines = $$('.text-line', this.container);
                            const tl = textLinesFadeIn(textLines, {
                                duration: 0.6,
                                stagger: 0.8
                            });
                            
                            tl.eventCallback('onComplete', () => {
                                // 统计数字跳动
                                this.playStatsCounterAnimation().then(() => {
                                    resolve();
                                });
                            });
                        });
                    }
                });
            } else {
                // 如果没有卷轴容器，直接淡入
                to(this.container, {
                    opacity: 1,
                    duration: 1,
                    ease: 'power2.out',
                    onComplete: () => {
                        resolve();
                    }
                });
            }
        });
    }
    
    /**
     * 播放卷轴展开动画
     * @returns {Promise}
     */
    playScrollUnfurlAnimation() {
        return new Promise((resolve) => {
            if (!this.scrollContainer) {
                resolve();
                return;
            }
            
            // 设置初始状态
            set(this.scrollContainer, {
                scaleY: 0,
                opacity: 0
            });
            
            // 展开动画
            to(this.scrollContainer, {
                scaleY: 1,
                opacity: 1,
                duration: 2,
                ease: 'power2.out',
                onComplete: () => {
                    resolve();
                }
            });
        });
    }
    
    /**
     * 播放统计数字跳动动画
     * @returns {Promise}
     */
    playStatsCounterAnimation() {
        return new Promise((resolve) => {
            const statValues = $$('.stat-value', this.container);
            
            statValues.forEach((el, index) => {
                const target = parseInt(el.textContent) || 0;
                let current = 0;
                const increment = target / 30; // 30帧完成
                
                const timer = setInterval(() => {
                    current += increment;
                    
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    
                    el.textContent = Math.round(current);
                }, 50);
            });
            
            // 等待动画完成
            setTimeout(() => {
                resolve();
            }, 2000);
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
        if (this.shareButton) {
            off(this.shareButton, 'click');
            off(this.shareButton, 'keydown');
        }
        
        if (this.replayButton) {
            off(this.replayButton, 'click');
            off(this.replayButton, 'keydown');
        }
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[终章] 已销毁');
    }
}

/**
 * 创建终章实例（工厂函数）
 * @returns {FinaleChapter}
 */
export function createFinaleChapter() {
    return new FinaleChapter();
}

/**
 * 默认终章实例
 */
let defaultFinaleChapter = null;

/**
 * 获取默认终章实例
 * @returns {FinaleChapter}
 */
export function getDefaultFinaleChapter() {
    if (!defaultFinaleChapter) {
        defaultFinaleChapter = new FinaleChapter();
    }
    
    return defaultFinaleChapter;
}

/**
 * 销毁默认终章实例
 */
export function destroyDefaultFinaleChapter() {
    if (defaultFinaleChapter) {
        defaultFinaleChapter.destroy();
        defaultFinaleChapter = null;
    }
}

// 导出
export default FinaleChapter;
export { FinaleChapter };
