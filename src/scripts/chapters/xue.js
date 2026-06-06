/**
 * 《学》章节逻辑 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现描摹"人"字互动
 */

'use strict';

import { $, $$, setStyle, addClass, removeClass, show, hide } from '../core/dom.js';
import { fadeIn, fadeUp, inkBloom, set, to, fromTo, timeline } from '../core/animation.js';
import { on, off, trigger, getEventPos, isTouchDevice, throttle } from '../core/event.js';
import InkTransition from '../components/ink-transition.js';

/**
 * 《学》章节类
 */
class XueChapter {
    /**
     * 构造函数
     */
    constructor() {
        /** @type {HTMLElement} 章节容器 */
        this.container = $('#chapter-xue');
        
        /** @type {HTMLCanvasElement} 描摹Canvas */
        this.canvas = $('#mimic-canvas');
        
        /** @type {CanvasRenderingContext2D} Canvas上下文 */
        this.ctx = null;
        
        /** @type {Object} 模板路径（撇、捺） */
        this.templatePaths = {
            stroke1: [], // 撇
            stroke2: []  // 捺
        };
        
        /** @type {Object} 用户描摹路径 */
        this.userPaths = {
            stroke1: [],
            stroke2: []
        };
        
        /** @type {number} 当前描摹笔画（1或2） */
        this.currentStroke = 1;
        
        /** @type {boolean} 是否正在描摹 */
        this.isDrawing = false;
        
        /** @type {boolean} 是否已初始化 */
        this.initialized = false;
        
        /** @type {boolean} 是否正在动画中 */
        this.isAnimating = false;
        
        /** @type {InkTransition} 墨晕过渡实例 */
        this.transition = null;
        
        /** @type {number} 描摹准确度阈值（75%） */
        this.accuracyThreshold = 0.75;
    }
    
    /**
     * 初始化
     */
    init() {
        if (this.initialized) {
            return;
        }
        
        // 初始化Canvas
        this.initCanvas();
        
        // 生成模板路径
        this.generateTemplatePaths();
        
        // 创建墨晕过渡实例
        this.transition = new InkTransition({
            overlaySelector: '#ink-transition',
            duration: 800
        });
        
        // 绑定事件
        this.bindEvents();
        
        // 标记为已初始化
        this.initialized = true;
        
        console.log('[《学》] 初始化完成');
    }
    
    /**
     * 初始化Canvas
     */
    initCanvas() {
        if (!this.canvas) {
            console.error('[《学》] Canvas元素不存在');
            return;
        }
        
        // 获取容器尺寸
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        
        // 设置Canvas尺寸（考虑设备像素比）
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
        
        // 获取上下文
        this.ctx = this.canvas.getContext('2d');
        this.ctx.scale(dpr, dpr);
        
        // 设置绘制样式
        this.ctx.strokeStyle = 'rgba(26, 21, 18, 0.8)';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    }
    
    /**
     * 生成模板路径（"人"字的撇和捺）
     */
    generateTemplatePaths() {
        const rect = this.canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        
        // 撇（第一笔）：从左上到右下
        const stroke1 = [];
        const startX1 = width * 0.4;
        const startY1 = height * 0.3;
        const endX1 = width * 0.3;
        const endY1 = height * 0.7;
        
        // 使用贝塞尔曲线生成平滑路径
        for (let t = 0; t <= 1; t += 0.02) {
            const x = startX1 + (endX1 - startX1) * t;
            const y = startY1 + (endY1 - startY1) * t + Math.sin(t * Math.PI) * 20;
            stroke1.push({ x, y });
        }
        
        this.templatePaths.stroke1 = stroke1;
        
        // 捺（第二笔）：从撇的中部到右下方
        const stroke2 = [];
        const startX2 = width * 0.45;
        const startY2 = height * 0.45;
        const endX2 = width * 0.65;
        const endY2 = height * 0.75;
        
        for (let t = 0; t <= 1; t += 0.02) {
            const x = startX2 + (endX2 - startX2) * t;
            const y = startY2 + (endY2 - startY2) * t + Math.sin(t * Math.PI) * 15;
            stroke2.push({ x, y });
        }
        
        this.templatePaths.stroke2 = stroke2;
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        if (!this.canvas) {
            return;
        }
        
        // 鼠标事件
        on(this.canvas, 'mousedown', (e) => this.onDrawStart(e));
        on(this.canvas, 'mousemove', (e) => this.onDrawMove(e));
        on(this.canvas, 'mouseup', (e) => this.onDrawEnd(e));
        on(this.canvas, 'mouseleave', (e) => this.onDrawEnd(e));
        
        // 触摸事件
        on(this.canvas, 'touchstart', (e) => {
            e.preventDefault();
            this.onDrawStart(e);
        });
        on(this.canvas, 'touchmove', (e) => {
            e.preventDefault();
            this.onDrawMove(e);
        });
        on(this.canvas, 'touchend', (e) => {
            e.preventDefault();
            this.onDrawEnd(e);
        });
    }
    
    /**
     * 开始描摹
     * @param {Event} e - 事件对象
     */
    onDrawStart(e) {
        if (this.isDrawing || this.isAnimating) {
            return;
        }
        
        this.isDrawing = true;
        
        const pos = getEventPos(e);
        const rect = this.canvas.getBoundingClientRect();
        const x = pos.x - rect.left;
        const y = pos.y - rect.top;
        
        // 检查是否接近当前笔画的起始点
        const currentPath = this.currentStroke === 1 ? 
            this.templatePaths.stroke1 : this.templatePaths.stroke2;
        const startPoint = currentPath[0];
        const distance = Math.sqrt(
            Math.pow(x - startPoint.x, 2) + 
            Math.pow(y - startPoint.y, 2)
        );
        
        if (distance > 30) {
            // 距离太远，不开始描摹
            this.isDrawing = false;
            return;
        }
        
        // 开始新路径
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        
        // 添加到用户路径
        const pathKey = `stroke${this.currentStroke}`;
        this.userPaths[pathKey].push({ x, y });
    }
    
    /**
     * 描摹移动
     * @param {Event} e - 事件对象
     */
    onDrawMove(e) {
        if (!this.isDrawing) {
            return;
        }
        
        const pos = getEventPos(e);
        const rect = this.canvas.getBoundingClientRect();
        const x = pos.x - rect.left;
        const y = pos.y - rect.top;
        
        // 绘制线条
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        
        // 添加到用户路径
        const pathKey = `stroke${this.currentStroke}`;
        this.userPaths[pathKey].push({ x, y });
    }
    
    /**
     * 结束描摹
     * @param {Event} e - 事件对象
     */
    onDrawEnd(e) {
        if (!this.isDrawing) {
            return;
        }
        
        this.isDrawing = false;
        
        // 检查准确度
        const accuracy = this.calculateAccuracy();
        
        if (accuracy >= this.accuracyThreshold) {
            // 准确度达标
            console.log(`[《学》] 笔画${this.currentStroke}描摹完成，准确度：${accuracy * 100}%`);
            
            // 笔画发光反馈
            this.showStrokeGlow();
            
            // 检查是否完成所有笔画
            if (this.currentStroke === 1) {
                // 进入第二笔
                this.currentStroke = 2;
                this.clearCanvas();
                this.showGuideForStroke2();
            } else {
                // 所有笔画完成
                this.onAllStrokesComplete();
            }
        } else {
            // 准确度不达标，清除重来
            console.log(`[《学》] 笔画${this.currentStroke}准确度不足，请重描`);
            this.clearCanvas();
            this.resetCurrentStroke();
        }
    }
    
    /**
     * 计算描摹准确度
     * @returns {number} 准确度（0-1）
     */
    calculateAccuracy() {
        const pathKey = `stroke${this.currentStroke}`;
        const templatePath = this.currentStroke === 1 ? 
            this.templatePaths.stroke1 : this.templatePaths.stroke2;
        const userPath = this.userPaths[pathKey];
        
        if (userPath.length === 0) {
            return 0;
        }
        
        // 计算用户路径上的每个点到模板路径的最近距离
        let totalDistance = 0;
        let matchedPoints = 0;
        
        userPath.forEach(point => {
            let minDistance = Infinity;
            
            templatePath.forEach(templatePoint => {
                const distance = Math.sqrt(
                    Math.pow(point.x - templatePoint.x, 2) + 
                    Math.pow(point.y - templatePoint.y, 2)
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                }
            });
            
            if (minDistance < 30) {
                matchedPoints++;
            }
            
            totalDistance += minDistance;
        });
        
        // 计算准确度
        const avgDistance = totalDistance / userPath.length;
        const accuracy = Math.max(0, 1 - avgDistance / 100);
        
        return accuracy;
    }
    
    /**
     * 显示笔画发光反馈
     */
    showStrokeGlow() {
        // 使用GSAP实现发光动画
        to(this.canvas, {
            filter: 'drop-shadow(0 0 20px rgba(26, 21, 18, 0.5))',
            duration: 0.3,
            yoyo: true,
            repeat: 1
        });
    }
    
    /**
     * 清除Canvas
     */
    clearCanvas() {
        const dpr = window.devicePixelRatio || 1;
        this.ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);
    }
    
    /**
     * 重置当前笔画
     */
    resetCurrentStroke() {
        const pathKey = `stroke${this.currentStroke}`;
        this.userPaths[pathKey] = [];
    }
    
    /**
     * 显示第二笔引导
     */
    showGuideForStroke2() {
        // 高亮显示第二笔的引导线
        const guide = $('.paper-guide .stroke-2');
        if (guide) {
            addClass(guide, 'active');
        }
    }
    
    /**
     * 所有笔画完成处理
     */
    onAllStrokesComplete() {
        console.log('[《学》] 所有笔画描摹完成！');
        
        this.isAnimating = true;
        
        // 播放笔画化河动画
        this.playInkToRiverAnimation();
    }
    
    /**
     * 播放笔画化河动画
     */
    playInkToRiverAnimation() {
        // 这里简化实现，实际应该使用预渲染视频或复杂SVG动画
        console.log('[《学》] 开始播放笔画化河动画');
        
        // 模拟动画延迟
        setTimeout(() => {
            // 显示文化印记【字】
            const imprint = $('#imprint-xue');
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
                                        from: 'xue',
                                        to: 'shi'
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
        }, 1000);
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
            
            // 文案淡入
            const textLines = $$('.text-line', this.container);
            const tl = timeline();
            
            textLines.forEach((line, index) => {
                tl.add(
                    fadeUp(line, { delay: index * 0.3 }),
                    index * 0.6
                );
            });
            
            tl.play();
            
            // 设置Canvas透明度
            to(this.canvas, {
                opacity: 1,
                duration: 1,
                delay: 1,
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
        if (this.canvas) {
            off(this.canvas, 'mousedown');
            off(this.canvas, 'mousemove');
            off(this.canvas, 'mouseup');
            off(this.canvas, 'mouseleave');
            off(this.canvas, 'touchstart');
            off(this.canvas, 'touchmove');
            off(this.canvas, 'touchend');
        }
        
        // 销毁墨晕过渡实例
        if (this.transition) {
            this.transition.destroy();
            this.transition = null;
        }
        
        // 标记为未初始化
        this.initialized = false;
        
        console.log('[《学》] 已销毁');
    }
}

/**
 * 创建《学》章节实例（工厂函数）
 * @returns {XueChapter}
 */
export function createXueChapter() {
    return new XueChapter();
}

/**
 * 默认《学》章节实例
 */
let defaultXueChapter = null;

/**
 * 获取默认《学》章节实例
 * @returns {XueChapter}
 */
export function getDefaultXueChapter() {
    if (!defaultXueChapter) {
        defaultXueChapter = new XueChapter();
    }
    
    return defaultXueChapter;
}

/**
 * 销毁默认《学》章节实例
 */
export function destroyDefaultXueChapter() {
    if (defaultXueChapter) {
        defaultXueChapter.destroy();
        defaultXueChapter = null;
    }
}

// 导出
export default XueChapter;
export { XueChapter };
