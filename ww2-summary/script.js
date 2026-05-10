const slidesData = [
    {
        type: 'intro',
        year: '',
        title: 'THẾ CHIẾN THỨ 2',
        desc: '1939 - 1945\nMột biên niên sử tóm tắt',
        duration: 4000
    },
    {
        type: 'content',
        year: '1939',
        title: 'KHỞI NGUỒN ĐAU THƯƠNG',
        desc: 'Đức Quốc Xã xâm lược Ba Lan. Anh và Pháp chính thức tuyên chiến với Đức. Đám mây đen chiến tranh bao phủ Châu Âu.',
        duration: 6000
    },
    {
        type: 'content',
        year: '1940',
        title: 'CHÂU ÂU THẤT THỦ',
        desc: 'Đức thực hiện chiến tranh chớp nhoáng (Blitzkrieg), càn quét Tây Âu. Pháp sụp đổ trong 6 tuần. Nước Anh kiên cường chống trả trong "Trận không chiến nước Anh".',
        duration: 6500
    },
    {
        type: 'content',
        year: '1941',
        title: 'QUY MÔ TOÀN CẦU',
        desc: 'Tháng 6: Đức xé bỏ hiệp ước, bất ngờ tấn công Liên Xô (Chiến dịch Barbarossa).\nTháng 12: Nhật Bản tấn công Trân Châu Cảng, kéo Hoa Kỳ vào vòng xoáy chiến tranh.',
        duration: 7000
    },
    {
        type: 'content',
        year: '1942',
        title: 'NHỮNG BƯỚC NGOẶT',
        desc: 'Trận Midway đánh dấu sự đổi chiều tại Thái Bình Dương. Tại Châu Âu, Trận Stalingrad đẫm máu bắt đầu, trở thành bước ngoặt chặn đứng đà tiến quân của Đức.',
        duration: 6500
    },
    {
        type: 'content',
        year: '1944',
        title: 'NGÀY D-DAY',
        desc: 'Quân Đồng Minh đổ bộ lên bãi biển Normandy (Pháp), mở ra mặt trận thứ hai tại Châu Âu. Vòng vây siết chặt Đức Quốc Xã từ cả hai phía Đông và Tây.',
        duration: 6000
    },
    {
        type: 'content',
        year: '1945',
        title: 'HỒI KẾT',
        desc: 'Tháng 5: Hồng Quân Liên Xô tiến vào Berlin, Đức đầu hàng vô điều kiện.\nTháng 8: Hai quả bom nguyên tử rơi xuống Hiroshima và Nagasaki. Nhật Bản đầu hàng. Thế Chiến 2 kết thúc.',
        duration: 8000
    },
    {
        type: 'intro',
        year: '',
        title: 'HÒA BÌNH',
        desc: 'Hơn 70 triệu sinh mạng đã ngã xuống.\nMột bài học không bao giờ được lãng quên.',
        duration: 5000
    }
];

const container = document.getElementById('slide-container');
const progressBar = document.getElementById('progress-bar');
const yearDisplay = document.getElementById('year-display');

let currentSlideIndex = 0;
let slideElements = [];
let totalDuration = slidesData.reduce((acc, slide) => acc + slide.duration, 0);

function init() {
    // Generate HTML for slides
    slidesData.forEach((slide, index) => {
        const div = document.createElement('div');
        div.className = `slide ${slide.type}`;
        
        let content = '';
        if (slide.year) {
            content += `<div class="slide-year">${slide.year}</div>`;
        }
        content += `<div class="slide-title">${slide.title}</div>`;
        // Replace newlines with <br> for desc
        const formattedDesc = slide.desc.replace(/\n/g, '<br>');
        content += `<div class="slide-desc">${formattedDesc}</div>`;
        
        div.innerHTML = content;
        container.appendChild(div);
        slideElements.push(div);
    });

    // Start Animation Loop
    startTimeline();
    playSlide(0);
}

function playSlide(index) {
    if (index >= slideElements.length) return; // End of presentation

    // Transition out previous slide
    if (index > 0) {
        const prevSlide = slideElements[index - 1];
        prevSlide.classList.remove('active');
        prevSlide.classList.add('exiting');
    }

    // Transition in current slide
    const currentSlide = slideElements[index];
    currentSlide.classList.remove('entering');
    currentSlide.classList.add('active');

    // Update Year Display
    if (slidesData[index].year) {
        yearDisplay.innerText = slidesData[index].year;
        yearDisplay.style.opacity = 1;
    } else {
        yearDisplay.style.opacity = 0;
    }

    // Schedule next slide
    setTimeout(() => {
        playSlide(index + 1);
    }, slidesData[index].duration);
}

function startTimeline() {
    // CSS transition approach
    progressBar.style.transition = `width ${totalDuration}ms linear`;
    // Slight delay to ensure browser paints first
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            progressBar.style.width = '100%';
        });
    });
}

// Automatically start when loaded
window.addEventListener('load', () => {
    // Thêm một chút delay ban đầu (1 giây) trước khi bắt đầu
    setTimeout(init, 1000);
});
