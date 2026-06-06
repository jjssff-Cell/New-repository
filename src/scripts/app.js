/**
 * 《人生如卷》主入口
 * version: v1.0 (最终版)
 * 
 * 应用启动、章节管理、状态协调
 */

'use strict';

import { $, $$, addClass, removeClass, show, hide, setStyle, getCSSVariable } from './core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from './core/animation.js';
import { on, off, trigger, wait, getEventPos, isTouchDevice, throttle } from './core/event.js';

// 导入章节模块
import CoverChapter from './chapters/cover.js';
import XueChapter from './chapters/xue.js';
import ShiChapter from './chapters/shi.js';
import JieChapter from './chapters/jie.js';
import ShanheChapter from './chapters/shanhe.js';
import FinaleChapter from './chapters/finale.js';

// 导入组件
import InkTransition from './components/ink-transition.js';

/**
 * 应用主类
 */
class App {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {string} 当前章节 */
        this.currentChapter = 'cover';
        
        /** @type {Object} 章节实例映射 */
        this.chapters = {};
        
        /** @type {Object} 应用状态 */
        this.state = {
            visitedChapters: [],
            stats: {
                poems: 0,
                jieqi: null,
                accuracy: 0
            }
        };
        
        /** @type {boolean} 是否正在章节切换中 */
        this.isTransitioning = false;
        
        /** @type {InkTransition} 墨晕过渡实例 */
        this.transition = null;
        
        /** @type {boolean} 是否已初始化 */
        this.initialized = false;
    }
    
    /**
     * 初始化应用
     */
    init() {
        if (this.initialized) {
            return;
        }
        
        console.log('[App] 《人生如卷》初始化...');
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 初始化所有章节
        this.initChapters();
        
        // 绑定全局事件
        this.bindGlobalEvents();
        
        // 显示加载完成
        this.onLoadComplete();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[App] 初始化完成');
    }
    
    /**
     * 初始化所有章节
     */
    initChapters() {
        // 创建章节实例
        this.chapters = {
            cover: new CoverChapter(),
            xue: new XueChapter(),
            shi: new ShiChapter(),
            jie: new JieChapter(),
            shanhe: new ShanheChapter(),
            finale: new FinaleChapter()
        };
        
        // 初始化每个章节
        Object.values(this.chapters).forEach(chapter => {
            chapter.init();
        });
        
        console.log('[App] 所有章节初始化完成');
    }
    
    /**
     * 绑定全局事件
     */
    bindGlobalEvents() {
        // 监听章节切换事件
        on(document, 'chapter-change', (e) => {
            const { from, to } = e.detail;
            this.switchChapter(from, to);
        });
        
        // 监听重置事件
        on(document, 'reset-all-chapters', () => {
            this.resetAllChapters();
        });
        
        // 监听窗口大小变化
        on(window, 'resize', throttle(() => {
            this.onResize();
        }, 250));
        
        // 监听页面可见性变化
        on(document, 'visibilitychange', () => {
            this.onVisibilityChange();
        });
        
        console.log('[App] 全局事件绑定完成');
    }
    
    /**
     * 章节切换
     * @param {string} from - 当前章节
     * @param {string} to - 目标章节
     */
    async switchChapter(from, to) {
        if (this.isTransitioning) {
            console.warn('[App] 正在切换中，忽略请求');
            return;
        }
        
        this.isTransitioning = true;
        
        console.log(`[App] 章节切换：${from} -> ${to}`);
        
        try {
            // 播放当前章节的离开动画
            if (this.chapters[from]) {
                await this.chapters[from].playExitAnimation();
            }
            
            // 更新当前章节
            this.currentChapter = to;
            this.state.visitedChapters.push(to);
            
            // 播放目标章节的进入动画
            if (this.chapters[to]) {
                await this.chapters[to].playEnterAnimation();
            }
            
            console.log(`[App] 章节切换完成：${to}`);
        } catch (error) {
            console.error('[App] 章节切换失败：', error);
        } finally {
            this.isTransitioning = false;
        }
    }
    
    /**
     * 重置所有章节
     */
    resetAllChapters() {
        console.log('[App] 重置所有章节');
        
        // 重置状态
        this.currentChapter = 'cover';
        this.state = {
            visitedChapters: ['cover'],
            stats: {
                poems: 0,
                jieqi: null,
                accuracy: 0
            }
        };
        
        // 重置每个章节
        Object.values(this.chapters).forEach(chapter => {
            if (chapter.destroy) {
                chapter.destroy();
            }
            
            // 重新初始化
            if (chapter.init) {
                chapter.init();
            }
        });
    }
    
    /**
     * 加载完成处理
     */
    onLoadComplete() {
        console.log('[App] 资源加载完成');
        
        // 隐藏加载画面
        const loader = $('#loader');
        if (loader) {
            to(loader, {
                opacity: 0,
                duration: 0.5,
                onComplete: () => {
                    hide(loader);
                    
                    // 显示封面章节
                    this.chapters.cover.playEnterAnimation();
                }
            });
        } else {
            // 没有加载画面，直接显示封面
            this.chapters.cover.playEnterAnimation();
        }
    }
    
    /**
     * 窗口大小变化处理
     */
    onResize() {
        console.log('[App] 窗口大小变化');
        
        // 通知所有章节
        Object.values(this.chapters).forEach(chapter => {
            if (chapter.onResize) {
                chapter.onResize();
            }
        });
    }
    
    /**
     * 页面可见性变化处理
     */
    onVisibilityChange() {
        if (document.hidden) {
            console.log('[App] 页面隐藏，暂停动画');
            
            // 暂停所有GSAP动画
            if (typeof gsap !== 'undefined') {
                gsap.globalTimeline.pause();
            }
        } else {
            console.log('[App] 页面显示，恢复动画');
            
            // 恢复所有GSAP动画
            if (typeof gsap !== 'undefined') {
                gsap.globalTimeline.resume();
            }
        }
    }
    
    /**
     * 更新应用状态
     * @param {Object} newState - 新状态
     */
    updateState(newState) {
        this.state = {
            ...this.state,
            ...newState
        };
        
        // 同步到终章
        if (this.chapters.finale) {
            this.chapters.finale.updateStats(this.state.stats);
        }
    }
    
    /**
     * 获取应用状态
     * @returns {Object}
     */
    getState() {
        return this.state;
    }
    
    /**
     * 销毁应用（清理所有资源）
     */
    destroy() {
        console.log('[App] 销毁应用');
        
        // 销毁所有章节
        Object.values(this.chapters).forEach(chapter => {
            if (chapter.destroy) {
                chapter.destroy();
            }
        });
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 移除全局事件监听器
        off(document, 'chapter-change');
        off(document, 'reset-all-chapters');
        off(window, 'resize');
        off(document, 'visibilitychange');
        
        // 重置状态
        this.currentChapter = 'cover';
        this.chapters = {};
        this.state = {
            visitedChapters: [],
            stats: {
                poems: 0,
                jieqi: null,
                accuracy: 0
            }
        };
        this.isTransitioning = false;
        this.initialized = false;
        
        console.log('[App] 应用已销毁');
    }
}

/**
 * 创建应用实例（单例模式）
 */
let appInstance = null;

/**
 * 获取应用实例
 * @returns {App}
 */
export function getApp() {
    if (!appInstance) {
        appInstance = new App();
    }
    
    return appInstance;
}

/**
 * 销毁应用实例
 */
export function destroyApp() {
    if (appInstance) {
        appInstance.destroy();
        appInstance = null;
    }
}

/**
 * 应用启动入口
 */
function startApp() {
    console.log('[App] 启动应用...');
    
    // 获取应用实例
    const app = getApp();
    
    // 初始化
    app.init();
    
    // 暴露到全局（调试用）
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.__APP__ = app;
    }
}

// DOM就绪后启动
if (document.readyState === 'loading') {
    on(document, 'DOMContentLoaded', startApp);
} else {
    // DOM已经就绪
    startApp();
}

// 导出
export default App;
export { App, startApp };
