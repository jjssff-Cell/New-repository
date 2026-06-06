/**
 * 墨韵晕染动画 - 《人生如卷》
 * version: v1.0 (最终版)
 * 实现笔画化河、墨韵扩散等高级动画
 */

'use strict';

import gsap from 'gsap';
import { $, setStyle } from '../core/dom.js';
import { to, fromTo, set, timeline } from '../core/animation.js';

/**
 * 墨韵晕染效果
 * @param {HTMLElement} target - 目标元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function inkBloomEffect(target, options = {}) {
    const { 
        duration = 0.8, 
        ease = 'power2.out',
        delay = 0,
        onComplete 
    } = options;
    
    // 设置初始状态
    set(target, {
        opacity: 0,
        scale: 0.8,
        filter: 'drop-shadow(0 0 0px rgba(26, 21, 18, 0))'
    });
    
    // 创建动画
    return to(target, {
        opacity: 1,
        scale: 1,
        filter: 'drop-shadow(0 0 10px rgba(26, 21, 18, 0.1))',
        duration,
        ease,
        delay,
        onComplete
    });
}

/**
 * 笔画化河动画
 * @param {HTMLElement} strokeEl - 笔画元素
 * @param {HTMLElement} riverContainer - 河流容器
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Timeline}
 */
export function inkToRiver(strokeEl, riverContainer, options = {}) {
    const { 
        duration = 4,
        onComplete 
    } = options;
    
    const tl = timeline();
    
    // 第一步：笔画发光
    tl.to(strokeEl, {
        filter: 'drop-shadow(0 0 20px rgba(26, 21, 18, 0.5))',
        duration: 0.5,
        ease: 'power2.inOut'
    });
    
    // 第二步：笔画脱离宣纸
    tl.to(strokeEl, {
        y: -20,
        duration: 0.5,
        ease: 'power2.out'
    }, '+=0.5');
    
    // 第三步：笔画变成墨河
    tl.to(strokeEl, {
        scaleX: 10,
        scaleY: 0.5,
        duration: 1,
        ease: 'power2.inOut',
        onStart: () => {
            // 创建河流元素
            const river = document.createElement('div');
            river.className = 'ink-river';
            riverContainer.appendChild(river);
        }
    }, '+=0.5');
    
    // 第四步：墨河流向窗外
    tl.to(strokeEl, {
        x: '100vw',
        opacity: 0,
        duration: 2,
        ease: 'power1.inOut',
        onComplete
    });
    
    return tl;
}

/**
 * 文化印记飞入动画（批量）
 * @param {HTMLElement[]} imprints - 印记元素数组
 * @param {HTMLElement} target - 目标位置
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Timeline}
 */
export function imprintsFlyIn(imprints, target, options = {}) {
    const { 
        duration = 4,
        stagger = 0.07,
        ease = 'power2.inOut'
    } = options;
    
    const tl = timeline();
    
    imprints.forEach((imprint, index) => {
        // 获取目标位置
        const targetRect = target.getBoundingClientRect();
        const imprintRect = imprint.getBoundingClientRect();
        
        const deltaX = targetRect.left + targetRect.width / 2 - (imprintRect.left + imprintRect.width / 2);
        const deltaY = targetRect.top + targetRect.height / 2 - (imprintRect.top + imprintRect.height / 2);
        
        // 设置初始位置（随机分布在屏幕外）
        set(imprint, {
            x: Math.random() * 1000 - 500,
            y: Math.random() * 1000 - 500,
            opacity: 0,
            scale: 0.5
        });
        
        // 飞入动画
        tl.to(imprint, {
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
            duration: duration / imprints.length,
            ease,
            delay: index * stagger
        }, 0); // 所有动画同时开始，通过delay交错
    });
    
    return tl;
}

/**
 * 文案逐句淡入
 * @param {HTMLElement[]} textLines - 文案行数组
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Timeline}
 */
export function textLinesFadeIn(textLines, options = {}) {
    const { 
        duration = 0.6,
        stagger = 1.2,
        ease = 'power2.out'
    } = options;
    
    const tl = timeline();
    
    textLines.forEach((line, index) => {
        tl.fromTo(line,
            {
                opacity: 0,
                y: 30
            },
            {
                opacity: 1,
                y: 0,
                duration,
                ease
            },
            index * stagger
        );
    });
    
    return tl;
}

/**
 * 圆月旋转动画
 * @param {HTMLElement} moonEl - 圆月元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function moonRotate(moonEl, options = {}) {
    const { 
        duration = 100, // 100秒一圈
        ease = 'none'
    } = options;
    
    return to(moonEl, {
        rotation: 360,
        duration,
        ease,
        repeat: -1
    });
}

/**
 * 萤火虫飞舞动画
 * @param {HTMLElement[]} fireflies - 萤火虫元素数组
 * @param {Object} [options={}] - 选项
 */
export function fireflyDance(fireflies, options = {}) {
    const { 
        duration = 15 // 15秒一个周期
    } = options;
    
    fireflies.forEach((firefly, index) => {
        // 随机路径
        const path = generateRandomPath(500, 300);
        
        to(firefly, {
            motionPath: {
                path
            },
            duration,
            ease: 'power1.inOut',
            repeat: -1,
            delay: index * 2
        });
    });
}

/**
 * 生成随机路径
 * @param {number} width - 宽度范围
 * @param {number} height - 高度范围
 * @returns {string} SVG路径字符串
 */
function generateRandomPath(width, height) {
    const startX = Math.random() * width - width / 2;
    const startY = Math.random() * height - height / 2;
    
    let path = `M ${startX},${startY}`;
    
    // 生成3-5个控制点
    const numPoints = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numPoints; i++) {
        const x = Math.random() * width - width / 2;
        const y = Math.random() * height - height / 2;
        const cpX = Math.random() * width - width / 2;
        const cpY = Math.random() * height - height / 2;
        
        path += ` Q ${cpX},${cpY} ${x},${y}`;
    }
    
    return path;
}

/**
 * 镜头拉远动画
 * @param {HTMLElement} container - 容器元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function cameraPullback(container, options = {}) {
    const { 
        duration = 3,
        ease = 'power2.inOut',
        onComplete 
    } = options;
    
    // 设置初始状态（特写）
    set(container, {
        scale: 2,
        transformOrigin: 'center center'
    });
    
    // 拉远动画
    return to(container, {
        scale: 1,
        duration,
        ease,
        onComplete
    });
}

/**
 * 文化长河涌出动画
 * @param {HTMLElement} riverEl - 河流元素
 * @param {Object} [options={}] - 选项
 * @returns {gsap.core.Tween}
 */
export function culturalRiverEmerge(riverEl, options = {}) {
    const { 
        duration = 3,
        ease = 'elastic.out(1, 0.3)',
        onComplete 
    } = options;
    
    // 设置初始状态
    set(riverEl, {
        width: 0,
        opacity: 0
    });
    
    // 涌出动画
    return to(riverEl, {
        width: '100%',
        opacity: 1,
        duration,
        ease,
        onComplete
    });
}

// 导出所有动画函数
export default {
    inkBloomEffect,
    inkToRiver,
    imprintsFlyIn,
    textLinesFadeIn,
    moonRotate,
    fireflyDance,
    cameraPullback,
    culturalRiverEmerge
};
