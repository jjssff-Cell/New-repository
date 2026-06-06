/**
 * 封面章节逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现封面页的交互和动画
 */

'use strict';

import { $, addClass, removeClass, setStyle, getCSSVariable } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from '../core/animation.js';
import { on, off, trigger, wait, getEventPos, isTouchDevice } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 封面章节类
 */
class CoverChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-cover');
        
        /** @type {HTMLElement} 开始按钮 */
        this.startButton = $('#start-button');
        
        /** @type {HTMLElement} 卷轴容器 */
        this.scrollContainer = $('.scroll-container');
        
        /** @type {HTMLElement} 标题 */
        this.title = $('.title');
        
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
            duration: 800,
            onStart: () => {
                console.log('[封面] 墨晕过渡开始');
            },
            onComplete: () => {
                console.log('[封面] 墨晕过渡完成');
            }
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[封面] 初始化完成');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 开始按钮点击事件
        if (this.startButton) {
            on(this.startButton, 'click', (e) => {
                e.preventDefault();
                this.onStartButtonClick();
            });
            
            // 键盘事件（无障碍）
            on(this.startButton, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.onStartButtonClick();
                }
            });
        }
        
        // 视差滚动事件
        this.bindParallax();
    }
    
    /**
     * 绑定视差滚动
     */
    bindParallax() {
        const parallaxLayers = $$('.parallax-layer', this.container);
        
        if (parallaxLayers.length === 0) {
            return;
        }
        
        // 使用requestAnimationFrame优化性能
        let ticking = false;
        
        const updateParallax = () => {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            
            parallaxLayers.forEach(layer => {
                const speed = parseFloat(layer.dataset.speed) || 0.5;
                const y = scrollY * speed;
                
                layer.style.transform = `translateY(${y}px)`;
            });
            
            ticking = false;
        };
        
        on(window, 'scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }
    
    /**
     * 开始按钮点击处理
     */
    onStartButtonClick() {
        if (this.isAnimating) {
            return;
        }
        
        this.isAnimating = true;
        
        // 禁用按钮
        this.startButton.disabled = true;
        addClass(this.startButton, 'disabled');
        
        console.log('[封面] 开始按钮点击，准备进入《学》章节');
        
        // 执行过渡动画
        this.transition.start({
            onComplete: () => {
                // 触发自定义事件，通知app.js切换章节
                trigger(document, 'chapter-change', {
                    from: 'cover',
                    to: 'xue'
                });
                
                // 反向过渡
                setTimeout(() => {
                    this.transition.reverse({
                        onComplete: () => {
                            this.isAnimating = false;
                            console.log('[封面] 进入《学》章节完成');
                        }
                    });
                }, 200);
            }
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
            
            // 标题墨韵晕染
            const titleAnim = inkBloom(this.title, {
                duration: 1.2,
                delay: 0.3,
                onComplete: () => {
                    // 按钮淡入
                    const buttonAnim = fadeUp(this.startButton, {
                        duration: 0.8,
                        delay: 0.5,
                        onComplete: () => {
                            resolve();
                        }
                    });
                }
            });
            
            // 卷轴摆动动画（循环）
            this.startScrollSway();
            
            // 云层流动动画
            this.startCloudAnimation();
            
            // 飞鸟移动动画
            this.startBirdAnimation();
        });
    }
    
    /**
     * 开始卷轴摆动动画
     */
    startScrollSway() {
        if (!this.scrollContainer) {
            return;
        }
        
        // 使用CSS animation（已在CSS中定义）
        addClass(this.scrollContainer, 'scroll-sway');
    }
    
    /**
     * 开始云层流动动画
     */
    startCloudAnimation() {
        const clouds = $$('.cloud', this.container);
        
        clouds.forEach((cloud, index) => {
            // 设置初始位置（随机）
            const startX = -300 - Math.random() * 200;
            const delay = Math.random() * 10;
            
            set(cloud, {
                x: startX,
                opacity: 0.2 + Math.random() * 0.3
            });
            
            // 使用GSAP动画
            to(cloud, {
                x: `+= ${window.innerWidth + 500}`,
                duration: 50 + Math.random() * 30,
                ease: 'none',
                repeat: -1,
                delay,
                onRepeat: () => {
                    // 重置位置
                    set(cloud, { x: startX });
                }
            });
        });
    }
    
    /**
     * 开始飞鸟移动动画
     */
    startBirdAnimation() {
        const birds = $$('.bird', this.container);
        
        birds.forEach((bird, index) => {
            // 设置初始位置（随机）
            const startX = Math.random() * window.innerWidth;
            const startY = 15 + Math.random() * 10; // 15%-25%
            
            set(bird, {
                x: startX,
                y: startY,
                opacity: 0.5 + Math.random() * 0.5
            });
            
            // 使用GSAP动画
            to(bird, {
                x: `+= ${200 + Math.random() * 300}`,
                y: `+=${-30 + Math.random() * 60}`,
                duration: 25 + Math.random() * 15,
                ease: 'power1.inOut',
                repeat: -1,
                yoyo: true,
                delay: Math.random() * 5,
                onRepeat: () => {
                    // 随机改变方向
                    const currentX = parseFloat(getComputedStyle(bird).getPropertyValue('--x')) || 0;
                    set(bird, {
                        x: currentX + (Math.random() > 0.5 ? 100 : -100),
                        y: startY + (Math.random() * 10 - 5)
                    });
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
            // 淡出动画
            const exitAnim = to(this.container, {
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
        if (this.startButton) {
            off(this.startButton, 'click');
            off(this.startButton, 'keydown');
        }
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[封面] 已销毁');
    }
}

/**
 * 创建封面章节实例（工厂函数）
 * @returns {CoverChapter}
 */
export function createCoverChapter() {
    return new CoverChapter();
}

/**
 * 默认封面章节实例
 */
let defaultCoverChapter = null;

/**
 * 获取默认封面章节实例
 * @returns {CoverChapter}
 */
export function getDefaultCoverChapter() {
    if (!defaultCoverChapter) {
        defaultCoverChapter = new CoverChapter();
    }
    
    return defaultCoverChapter;
}

/**
 * 销毁默认封面章节实例
 */
export function destroyDefaultCoverChapter() {
    if (defaultCoverChapter) {
        defaultCoverChapter.destroy();
        defaultCoverChapter = null;
    }
}

// 导出
export default CoverChapter;
export { CoverChapter };
