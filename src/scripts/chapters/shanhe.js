/**
 * 《山河》章节逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现文化长河浏览互动
 */

'use strict';

import { $, $$, addClass, removeClass, show, hide, setStyle, getCSSVariable } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline, scrollTo } from '../core/animation.js';
import { on, off, trigger, wait, getEventPos, throttle } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 《山河》章节类
 */
class ShanheChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-shanhe');
        
        /** @type {HTMLElement} 河流容器 */
        this.riverContainer = $('.river-container');
        
        /** @type {HTMLElement} 河流元素 */
        this.riverEl = $('.cultural-river');
        
        /** @type {HTMLElement[]} 文化印记图标数组 */
        this.imprintIcons = [];
        
        /** @type {number} 当前滚动位置 */
        this.scrollPosition = 0;
        
        /** @type {number} 滚动速度 */
        this.scrollSpeed = 1;
        
        /** @type {boolean} 是否自动滚动 */
        this.autoScroll = true;
        
        /** @type {number} 自动滚动定时器 */
        this.autoScrollTimer = null;
        
        /** @type {Object} 镜头参数 */
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1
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
        
        // 获取文化印记图标
        this.imprintIcons = $$('.imprint-icon', this.container);
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[《山河》] 初始化完成');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 鼠标滚轮事件
        on(this.container, 'wheel', (e) => {
            e.preventDefault();
            this.onWheel(e);
        }, { passive: false });
        
        // 触摸滑动事件
        let touchStartY = 0;
        let touchStartX = 0;
        
        on(this.container, 'touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        
        on(this.container, 'touchmove', (e) => {
            e.preventDefault();
            const deltaY = touchStartY - e.touches[0].clientY;
            const deltaX = touchStartX - e.touches[0].clientX;
            
            this.scrollPosition += deltaY * this.scrollSpeed;
            this.updateCamera();
            
            touchStartY = e.touches[0].clientY;
            touchStartX = e.touches[0].clientX;
        }, { passive: false });
        
        // 文化印记点击事件
        this.imprintIcons.forEach(icon => {
            on(icon, 'click', (e) => {
                e.preventDefault();
                this.onImprintClick(icon);
            });
        });
        
        // 键盘事件（无障碍）
        on(document, 'keydown', (e) => {
            if (this.container.style.display === 'none') {
                return;
            }
            
            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.scrollPosition -= 100;
                    this.updateCamera();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.scrollPosition += 100;
                    this.updateCamera();
                    break;
                case ' ':
                    e.preventDefault();
                    this.autoScroll = !this.autoScroll;
                    if (this.autoScroll) {
                        this.startAutoScroll();
                    } else {
                        this.stopAutoScroll();
                    }
                    break;
            }
        });
    }
    
    /**
     * 鼠标滚轮处理
     * @param {WheelEvent} e - 滚轮事件
     */
    onWheel(e) {
        if (this.isAnimating) {
            return;
        }
        
        // 停止自动滚动
        this.autoScroll = false;
        this.stopAutoScroll();
        
        // 更新滚动位置
        this.scrollPosition += e.deltaY * this.scrollSpeed;
        
        // 限制滚动范围
        const maxScroll = this.riverEl ? this.riverEl.scrollWidth - window.innerWidth : 0;
        this.scrollPosition = Math.max(0, Math.min(this.scrollPosition, maxScroll));
        
        // 更新镜头
        this.updateCamera();
    }
    
    /**
     * 更新镜头位置
     */
    updateCamera() {
        if (!this.riverContainer) {
            return;
        }
        
        // 使用GSAP平滑动画
        to(this.riverContainer, {
            x: -this.scrollPosition,
            duration: 0.5,
            ease: 'power2.out'
        });
        
        // 检查是否到达河流尽头
        const maxScroll = this.riverEl ? this.riverEl.scrollWidth - window.innerWidth : 0;
        if (this.scrollPosition >= maxScroll * 0.9) {
            this.onReachRiverEnd();
        }
    }
    
    /**
     * 文化印记点击处理
     * @param {HTMLElement} icon - 印记图标元素
     */
    onImprintClick(icon) {
        if (this.isAnimating) {
            return;
        }
        
        const imprintType = icon.dataset.imprint;
        console.log(`[《山河》] 点击文化印记：${imprintType}`);
        
        // 播放墨韵扩散动画
        this.playInkSpreadAnimation(icon);
        
        // 显示详细信息
        this.showImprintDetail(imprintType);
    }
    
    /**
     * 播放墨韵扩散动画
     * @param {HTMLElement} icon - 印记图标元素
     */
    playInkSpreadAnimation(icon) {
        // 创建墨韵扩散效果
        const spread = document.createElement('div');
        spread.className = 'ink-spread';
        spread.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(26, 21, 18, 0.3) 0%, transparent 70%);
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 100;
        `;
        
        icon.appendChild(spread);
        
        // 动画
        to(spread, {
            width: '200px',
            height: '200px',
            opacity: 0,
            duration: 1,
            ease: 'power2.out',
            onComplete: () => {
                if (spread.parentNode) {
                    spread.parentNode.removeChild(spread);
                }
            }
        });
    }
    
    /**
     * 显示文化印记详细信息
     * @param {string} imprintType - 印记类型
     */
    showImprintDetail(imprintType) {
        // 创建详细信息弹窗
        const detail = document.createElement('div');
        detail.className = 'imprint-detail';
        
        const data = this.getImprintData(imprintType);
        
        detail.innerHTML = `
            <div class="imprint-detail-header">
                <h3>${data.title}</h3>
                <button class="close-btn">&times;</button>
            </div>
            <div class="imprint-detail-body">
                <p>${data.description}</p>
                <div class="imprint-detail-stats">
                    <div class="stat">
                        <span class="stat-value">${data.count}</span>
                        <span class="stat-label">项目数量</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${data.regions}</span>
                        <span class="stat-label">涉及地区</span>
                    </div>
                </div>
            </div>
        `;
        
        // 设置样式
        detail.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(253, 246, 236, 0.98);
            border: 2px solid var(--color-ink);
            border-radius: 16px;
            padding: 32px;
            box-shadow: 0 16px 64px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            max-width: 500px;
            opacity: 0;
            scale: 0.8;
        `;
        
        document.body.appendChild(detail);
        
        // 播放淡入动画
        to(detail, {
            opacity: 1,
            scale: 1,
            duration: 0.5,
            ease: 'back.out(1.7)'
        });
        
        // 关闭按钮事件
        const closeBtn = detail.querySelector('.close-btn');
        if (closeBtn) {
            on(closeBtn, 'click', () => {
                to(detail, {
                    opacity: 0,
                    scale: 0.8,
                    duration: 0.3,
                    onComplete: () => {
                        if (detail.parentNode) {
                            detail.parentNode.removeChild(detail);
                        }
                    }
                });
            });
        }
        
        // 3秒后自动关闭
        setTimeout(() => {
            if (detail.parentNode) {
                to(detail, {
                    opacity: 0,
                    scale: 0.8,
                    duration: 0.3,
                    onComplete: () => {
                        if (detail.parentNode) {
                            detail.parentNode.removeChild(detail);
                        }
                    }
                });
            }
        }, 5000);
    }
    
    /**
     * 获取文化印记数据
     * @param {string} imprintType - 印记类型
     * @returns {Object}
     */
    getImprintData(imprintType) {
        const dataMap = {
            'home': {
                title: '【家】',
                description: '家文化是中国传统文化的基石，体现了亲情、责任和传承。从古至今，家文化一直是中国人精神世界的核心。',
                count: 120,
                regions: 31
            },
            'character': {
                title: '【字】',
                description: '汉字是中华文化的瑰宝，每一个汉字都承载着深厚的文化内涵和历史记忆。书法艺术更是将汉字之美发挥到极致。',
                count: 85,
                regions: 28
            },
            'poem': {
                title: '【诗】',
                description: '诗词是中华文化的精髓，从《诗经》到唐诗宋词，诗词记录了中国人民的情感世界和审美追求。',
                count: 200,
                regions: 34
            },
            'ritual': {
                title: '【礼】',
                description: '礼仪文化体现了中华民族的文明素养和道德规范。从古代的礼乐制度到现代的礼仪规范，礼仪文化一直在传承发展。',
                count: 95,
                regions: 30
            },
            'art': {
                title: '【艺】',
                description: '传统艺术形式多样，包括音乐、舞蹈、戏曲、绘画等。这些艺术形式不仅是娱乐，更是文化传承的重要载体。',
                count: 150,
                regions: 32
            },
            'craft': {
                title: '【匠】',
                description: '工匠精神体现了中华民族的精益求精和追求卓越。从古代的青铜器到现代的手工艺品，匠人精神一直在传承。',
                count: 180,
                regions: 33
            },
            'festival': {
                title: '【节】',
                description: '传统节日是中华文化的重要组成部分，体现了中国人民的时间观念和生活方式。每个节日都有其独特的文化内涵。',
                count: 50,
                regions: 31
            }
        };
        
        return dataMap[imprintType] || {
            title: '【未知】',
            description: '暂无详细信息',
            count: 0,
            regions: 0
        };
    }
    
    /**
     * 到达河流尽头处理
     */
    onReachRiverEnd() {
        console.log('[《山河》] 到达河流尽头');
        
        // 显示文化印记【匠】
        const imprint = $('#imprint-shanhe');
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
                                    from: 'shanhe',
                                    to: 'finale'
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
     * 开始自动滚动
     */
    startAutoScroll() {
        if (this.autoScrollTimer) {
            return;
        }
        
        this.autoScrollTimer = setInterval(() => {
            if (!this.autoScroll) {
                this.stopAutoScroll();
                return;
            }
            
            this.scrollPosition += 1;
            this.updateCamera();
        }, 50);
    }
    
    /**
     * 停止自动滚动
     */
    stopAutoScroll() {
        if (this.autoScrollTimer) {
            clearInterval(this.autoScrollTimer);
            this.autoScrollTimer = null;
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
            
            // 文化长河涌出动画
            if (this.riverEl) {
                culturalRiverEmerge(this.riverEl, {
                    duration: 2,
                    onComplete: () => {
                        // 开始自动滚动
                        this.autoScroll = true;
                        this.startAutoScroll();
                    }
                });
            }
            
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
            // 停止自动滚动
            this.autoScroll = false;
            this.stopAutoScroll();
            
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
        if (this.container) {
            off(this.container, 'wheel');
            off(this.container, 'touchstart');
            off(this.container, 'touchmove');
        }
        
        this.imprintIcons.forEach(icon => {
            off(icon, 'click');
        });
        
        off(document, 'keydown');
        
        // 停止自动滚动
        this.autoScroll = false;
        this.stopAutoScroll();
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[《山河》] 已销毁');
    }
}

/**
 * 创建《山河》章节实例（工厂函数）
 * @returns {ShanheChapter}
 */
export function createShanheChapter() {
    return new ShanheChapter();
}

/**
 * 默认《山河》章节实例
 */
let defaultShanheChapter = null;

/**
 * 获取默认《山河》章节实例
 * @returns {ShanheChapter}
 */
export function getDefaultShanheChapter() {
    if (!defaultShanheChapter) {
        defaultShanheChapter = new ShanheChapter();
    }
    
    return defaultShanheChapter;
}

/**
 * 销毁默认《山河》章节实例
 */
export function destroyDefaultShanheChapter() {
    if (defaultShanheChapter) {
        defaultShanheChapter.destroy();
        defaultShanheChapter = null;
    }
}

// 导出
export default ShanheChapter;
export { ShanheChapter };
