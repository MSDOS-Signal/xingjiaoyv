// 导航栏滚动效果
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-md');
    navbar.classList.remove('bg-transparent');
    
    // 修改导航链接颜色
    const navLinks = navbar.querySelectorAll('nav a');
    navLinks.forEach(link => {
      link.classList.remove('text-white');
      link.classList.add('text-dark');
    });
    
    // 显示返回顶部按钮
    backToTop.classList.remove('opacity-0', 'invisible');
    backToTop.classList.add('opacity-100', 'visible');
  } else {
    navbar.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-md');
    navbar.classList.add('bg-transparent');
    
    // 恢复导航链接颜色
    const navLinks = navbar.querySelectorAll('nav a');
    navLinks.forEach(link => {
      link.classList.add('text-white');
      link.classList.remove('text-dark');
    });
    
    // 隐藏返回顶部按钮
    backToTop.classList.add('opacity-0', 'invisible');
    backToTop.classList.remove('opacity-100', 'visible');
  }
});

// 移动端菜单
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    if (mobileMenu.classList.contains('hidden')) {
      menuBtn.innerHTML = '<i class="fa fa-bars"></i>';
    } else {
      menuBtn.innerHTML = '<i class="fa fa-times"></i>';
    }
  });
  
  // 关闭移动菜单的链接点击
  const mobileLinks = mobileMenu.querySelectorAll('a');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuBtn.innerHTML = '<i class="fa fa-bars"></i>';
    });
  });
}

// FAQ 手风琴效果
const faqToggles = document.querySelectorAll('.faq-toggle');

faqToggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    const content = toggle.nextElementSibling;
    const icon = toggle.querySelector('i');
    
    // 切换当前 FAQ 的显示状态
    content.classList.toggle('hidden');
    icon.classList.toggle('fa-plus');
    icon.classList.toggle('fa-minus');
    icon.classList.toggle('rotate-45');
    
    // 关闭其他打开的 FAQ
    faqToggles.forEach(otherToggle => {
      if (otherToggle !== toggle) {
        const otherContent = otherToggle.nextElementSibling;
        const otherIcon = otherToggle.querySelector('i');
        
        if (!otherContent.classList.contains('hidden')) {
          otherContent.classList.add('hidden');
          otherIcon.classList.remove('fa-minus', 'rotate-45');
          otherIcon.classList.add('fa-plus');
        }
      }
    });
  });
});

// 返回顶部
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// 页面加载时的动画
document.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('.animate-on-load');
  elements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('animate-fadeIn');
    }, 100 * index);
  });
});
