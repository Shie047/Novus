  const openBtn = document.getElementById('openModalBtn');
  const closeBtn = document.getElementById('closeModalBtn');
  const overlay = document.getElementById('popupOverlay');

  openBtn.addEventListener('click', () => {
    overlay.style.display = 'flex';
  });

  closeBtn.addEventListener('click', () => {
    overlay.style.display = 'none';
  });

// đăng ký

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const formData = new FormData(registerForm);
  const ho = (formData.get('ho') || '').trim();
  const ten = (formData.get('ten') || '').trim();
  const tendangnhap = (formData.get('tendangnhap') || '').trim();
  const email = (formData.get('email') || '').trim();
  const pw = (formData.get('matkhau') || '').toString();
  const pw2 = (formData.get('matkhau2') || '').toString();
  const phone = (formData.get('sdt') || '').trim();

  if (pw !== pw2) {
    alert('❌ Mật khẩu nhập lại không khớp!');
    return;
  }
  if (phone.length !== 10 && phone.length !== 11) {
    alert('❌ Số điện thoại phải có 10 hoặc 11 chữ số!');
    return;
  }

  const key = 'dangkyList';
  const current = JSON.parse(localStorage.getItem(key) || '[]');

  if (current.some(u => u.email === email)) {
    alert('❌ Email đã tồn tại.');
    return;
  }
  if (current.some(u => u.tendangnhap === tendangnhap)) {
    alert('❌ Tên đăng nhập đã tồn tại.');
    return;
  }
  const fullName = `${ho} ${ten}`.trim();

const record = {
  ho,
  ten,
  tendangnhap,
  email,
  sdt: phone,
  matkhau: pw,
  ngayDangKy: new Date().toISOString(),
  trangthai: 'đã duyệt',
  fullname: fullName // lưu luôn vào record
};

  current.push(record);
localStorage.setItem(key, JSON.stringify(current));

// lưu thông tin hiển thị
localStorage.setItem('fullname', fullName);
localStorage.setItem('username', tendangnhap);
localStorage.setItem('email', email);
localStorage.setItem('sdt', phone);
localStorage.setItem('avt', 'Img/matdinh.png');
  alert('✅ Đăng ký thành công.');
  registerForm.reset();
  location.reload();
});


// đóng mở cập nhật giao diện avt người dùng

document.addEventListener('DOMContentLoaded', () => {
  const template = document.getElementById('profile-popup-template');
  if (!template) return;

  let popupNode = null;
  let backdropNode = null;
  let escHandler = null;

  function resolveContactFromStorage() {
    let email = localStorage.getItem('email') || '';
    let phone = localStorage.getItem('sdt') || '';

    if ((!email || !phone) && localStorage.getItem('dangkyList')) {
      try {
        const list = JSON.parse(localStorage.getItem('dangkyList') || '[]');
        const savedUsername = (localStorage.getItem('username') || '').toLowerCase();
        if (savedUsername) {
          const found = list.find(u => (u.tendangnhap || '').toLowerCase() === savedUsername);
          if (found) {
            email = email || (found.email || '');
            phone = phone || (found.sdt || '');
          }
        }
      } catch (err) {
        console.error('Lỗi parse dangkyList', err);
      }
    }

    return { email, phone };
  }

  function openProfilePopup(anchorEl, user = {}) {
    closeProfilePopup();

    const clone = template.content.cloneNode(true);
    const backdrop = clone.querySelector('.profile-popup-backdrop');
    const popup = clone.querySelector('.profile-popup');
    if (!backdrop || !popup) return;


    const nameEl = popup.querySelector('.profile-name');
    const emailEl = popup.querySelector('.pp-email');
    const phoneEl = popup.querySelector('.pp-phone');
    const avtImg = popup.querySelector('.pp-avt');

const fullName = localStorage.getItem('fullname') || '';
const displayName = user.name || 'TÊN NGƯỜI DÙNG';
if (nameEl) nameEl.textContent = fullName ? `${fullName} (${displayName})` : displayName;


    const contact = resolveContactFromStorage();
    const emailVal = user.email || contact.email || '';
    const phoneVal = user.phone || contact.phone || '';

    if (emailEl) emailEl.textContent = emailVal;
    if (phoneEl) phoneEl.textContent = phoneVal;
    if (avtImg && user.avt) avtImg.src = user.avt;

    document.body.appendChild(backdrop);
    backdrop.classList.add('show');


    const rect = anchorEl.getBoundingClientRect();
    const popupWidth = 424;
    const popupHeight = 325;
    let left = rect.left + window.scrollX + rect.width - popupWidth;
    let top = rect.bottom + window.scrollY + 8;

    if (left < 8) left = rect.left + window.scrollX;
    if (left + popupWidth > window.innerWidth - 8) left = window.innerWidth - popupWidth - 8;
    if (top + popupHeight > window.scrollY + window.innerHeight - 8) {
      top = rect.top + window.scrollY - popupHeight - 8;
    }

    backdrop.style.position = 'absolute';
    backdrop.style.left = '0';
    backdrop.style.top = '0';
    popup.style.position = 'absolute';
    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;

    popupNode = popup;
    backdropNode = backdrop;


    popup.querySelector('.profile-close')?.addEventListener('click', closeProfilePopup);
    backdrop.addEventListener('mousedown', (ev) => { if (!popup.contains(ev.target)) closeProfilePopup(); });

    escHandler = (e) => { if (e.key === 'Escape') closeProfilePopup(); };
    document.addEventListener('keydown', escHandler);

    backdrop._cleanup = () => { document.removeEventListener('keydown', escHandler); escHandler = null; };
  }

  function closeProfilePopup() {
    if (!backdropNode) return;
    if (typeof backdropNode._cleanup === 'function') backdropNode._cleanup();
    backdropNode.remove();
    backdropNode = null;
    popupNode = null;
  }


  document.addEventListener('click', (e) => {
const btn = e.target.closest('.nutavt1, .nutavt2');

    if (!btn) return;
    e.preventDefault();

    if (backdropNode) { closeProfilePopup(); return; }

    const user = {
      name: localStorage.getItem('username') || 'TÊN NGƯỜI DÙNG',
      email: localStorage.getItem('email') || '',
      phone: localStorage.getItem('sdt') || '',
      avt: localStorage.getItem('avt') || 'Img/matdinh.png'
    };

    openProfilePopup(btn, user);
  });

  window.closeProfilePopup = closeProfilePopup;
});




// logout

document.addEventListener('DOMContentLoaded', () => {

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-logout');
    if (!btn) return;

    const keysToRemove = ['daDangNhap','fullname','displayName', 'username', 'avt', 'email', 'sdt','role'];
    keysToRemove.forEach(k => localStorage.removeItem(k));

    if (window.firebase && firebase.auth && typeof firebase.auth().signOut === 'function') {
      firebase.auth().signOut().catch(err => console.warn('Firebase signOut error:', err));
    }


    if (typeof window.closeProfilePopup === 'function') {
      try { window.closeProfilePopup(); } catch (e) {  }
    }


    const userInfo = document.getElementById('user-info');
    if (userInfo) userInfo.innerHTML = '';

    const hanhdong = document.getElementById('hanhdong') || document.getElementById('navtrai');
    if (hanhdong) hanhdong.style.display = '';

    location.reload();
  });
});

function openChangeNamePopup() {
  document.getElementById('changeNamePopup').style.display = 'flex';

  // điền sẵn dữ liệu hiện tại
  document.getElementById('newDisplayName').value = localStorage.getItem('username') || '';
  document.getElementById('newEmail').value = localStorage.getItem('email') || '';
  document.getElementById('newPhone').value = localStorage.getItem('sdt') || '';
}

function saveNewDisplayName() {
  const newName = document.getElementById('newDisplayName').value.trim();
  const newEmail = document.getElementById('newEmail').value.trim();
  const newPhone = document.getElementById('newPhone').value.trim();

  if (!newName) {
    alert("Vui lòng nhập tên hiển thị mới");
    return;
  }

  const key = 'dangkyList';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const currentEmail = localStorage.getItem('email') || '';

  // Kiểm tra trùng email
  if (newEmail && newEmail !== currentEmail) {
    const exists = list.some(u => u.email && u.email.toLowerCase() === newEmail.toLowerCase());
    if (exists) {
      alert("❌ Email đã tồn tại, vui lòng nhập email khác!");
      return;
    }
  }

  // Cập nhật bản ghi trong dangkyList nhưng KHÔNG đổi tendangnhap
  const updatedList = list.map(u => {
    if (u.email === currentEmail) {
      return {
        ...u,
        displayName: newName, // tên hiển thị
        email: newEmail || u.email,
        sdt: newPhone || u.sdt
      };
    }
    return u;
  });
  localStorage.setItem(key, JSON.stringify(updatedList));

  // Cập nhật localStorage cho user hiện tại
  localStorage.setItem('username', newName); // tên hiển thị
  if (newEmail) localStorage.setItem('email', newEmail);
  if (newPhone) localStorage.setItem('sdt', newPhone);

  closeChangeNamePopup();

  alert("✅ Thông tin đã được lưu thành công!");
  location.reload();
}

function closeChangeNamePopup() {
  const popup = document.getElementById('changeNamePopup');
  if (popup) {
    popup.style.display = 'none';
  }
}
document.addEventListener("DOMContentLoaded", () => {
  const dangKyNgayLink = document.querySelector(".dangkyngay");
  const overlay = document.getElementById("popupOverlay");
  const loginPopup = document.getElementById("loginPopup");

  if (dangKyNgayLink && overlay) {
    dangKyNgayLink.addEventListener("click", (e) => {
      e.preventDefault(); // ngăn không cho nhảy trang #
      // Ẩn popup đăng nhập
      if (loginPopup) loginPopup.style.display = "none";
      // Hiện popup đăng ký
      overlay.style.display = "flex";
    });
  }
});
// xử lý đăng nhập
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm"); // form đăng nhập của bạn
  if (!loginForm) return;

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(loginForm);
    const tendangnhap = (formData.get("tendangnhap") || "").trim();
    const pw = (formData.get("matkhau") || "").toString();

    const list = JSON.parse(localStorage.getItem("dangkyList") || "[]");
    const found = list.find(u => u.tendangnhap === tendangnhap && u.matkhau === pw);

    if (!found) {
      alert("❌ Sai tên đăng nhập hoặc mật khẩu");
      return;
    }

    // nếu là nhà tuyển dụng thì gắn thêm {ntd}
    let displayName = found.tendangnhap;
    if (found.role === "ntd") {
      displayName = `${displayName}{ntd}`;
    }

// lưu thông tin đăng nhập hiện tại
localStorage.setItem("daDangNhap", "true");
localStorage.setItem("username", found.tendangnhap + (found.role === "ntd" ? "{ntd}" : ""));
localStorage.setItem("fullname", found.fullname || "");
localStorage.setItem("email", found.email || "");
localStorage.setItem("sdt", found.sdt || "");
localStorage.setItem("avt", "Img/matdinh.png");
localStorage.setItem("role", found.role || "ungvien");



    alert(`✅ Đăng nhập thành công: ${displayName}`);
    location.reload();
  });
});

