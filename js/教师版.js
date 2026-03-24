// 导航栏滚动效果
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-md');
    navbar.classList.remove('bg-transparent');
    
    const navLinks = navbar.querySelectorAll('nav a');
    navLinks.forEach(link => {
      link.classList.remove('text-white');
      link.classList.add('text-dark');
    });
    
    backToTop.classList.remove('opacity-0', 'invisible');
    backToTop.classList.add('opacity-100', 'visible');
  } else {
    navbar.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-md');
    navbar.classList.add('bg-transparent');
    
    const navLinks = navbar.querySelectorAll('nav a');
    navLinks.forEach(link => {
      link.classList.add('text-white');
      link.classList.remove('text-dark');
    });
    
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
    
    content.classList.toggle('hidden');
    icon.classList.toggle('fa-plus');
    icon.classList.toggle('fa-minus');
    icon.classList.toggle('rotate-45');
    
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

// 页面加载动画
document.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('.animate-on-load');
  elements.forEach((el, index) => {
    setTimeout(() => {
      el.classList.add('animate-fadeIn');
    }, 100 * index);
  });
});
