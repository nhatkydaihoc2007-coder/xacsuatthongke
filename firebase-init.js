// firebase-init.js - Quản lý khởi tạo Firebase & các thao tác Firestore
(function (global) {
  'use strict';

  let app = null;
  let db = null;

  // Lấy config từ window.FIREBASE_CONFIG hoặc localStorage
  function getConfig() {
    if (global.FIREBASE_CONFIG && global.FIREBASE_CONFIG.apiKey && global.FIREBASE_CONFIG.projectId) {
      return global.FIREBASE_CONFIG;
    }
    try {
      const stored = localStorage.getItem('firebase_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.apiKey && parsed.projectId) {
          return parsed;
        }
      }
    } catch (e) {}
    return null;
  }

  function isConfigured() {
    const cfg = getConfig();
    return !!(cfg && cfg.apiKey && cfg.projectId);
  }

  function initFirebase() {
    if (db) return db;
    const cfg = getConfig();
    if (!cfg) return null;

    try {
      if (!firebase.apps.length) {
        app = firebase.initializeApp(cfg);
      } else {
        app = firebase.app();
      }
      db = firebase.firestore();

      // Bật cache offline của Firestore (nếu trình duyệt hỗ trợ)
      try {
        db.enablePersistence({ synchronizeTabs: true }).catch(err => {
          if (err.code === 'failed-precondition') {
            console.warn('Firestore offline persistence: multiple tabs open');
          } else if (err.code === 'unimplemented') {
            console.warn('Firestore offline persistence: browser not supported');
          }
        });
      } catch (e) {}

      return db;
    } catch (err) {
      console.error('Lỗi khởi tạo Firebase:', err);
      return null;
    }
  }

  // Tải tóm tắt dữ liệu (danh sách môn, chương, số lượng)
  async function fetchSummary() {
    const firestore = initFirebase();
    if (!firestore) return null;
    try {
      const doc = await firestore.collection('metadata').doc('summary').get();
      if (doc.exists) {
        return doc.data();
      }
    } catch (e) {
      console.warn('Không thể nạp metadata/summary từ Firestore:', e);
    }
    return null;
  }

  // Cập nhật tóm tắt dữ liệu
  async function updateSummary(data) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');
    await firestore.collection('metadata').doc('summary').set({
      subjects: data.subjects || [],
      chapters: data.chapters || {},
      totalCount: data.totalCount || 0,
      lastUpdated: new Date().toISOString()
    }, { merge: true });
  }

  // Nạp câu hỏi theo trang (Pagination)
  async function fetchExercisesPage({ subject = 'all', chapter = 'all', limit = 25, lastDoc = null } = {}) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');

    let q = firestore.collection('exercises');
    if (subject && subject !== 'all') {
      q = q.where('subject', '==', subject);
    }
    if (chapter && chapter !== 'all') {
      q = q.where('chapter', '==', chapter);
    }

    q = q.orderBy('createdAt', 'desc').limit(limit);

    if (lastDoc) {
      q = q.startAfter(lastDoc);
    }

    const snapshot = await q.get();
    const list = [];
    snapshot.forEach(doc => {
      const d = doc.data();
      list.push(Object.assign({ id: doc.id }, d));
    });

    const newLastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
    const hasMore = snapshot.docs.length === limit;

    return { exercises: list, lastDoc: newLastDoc, hasMore };
  }

  // Nạp toàn bộ câu hỏi của 1 môn (dành cho thi thử / xuất đề / học tập)
  async function fetchAllExercisesForSubject(subject = 'all') {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');

    let q = firestore.collection('exercises');
    if (subject && subject !== 'all') {
      q = q.where('subject', '==', subject);
    }

    const snapshot = await q.get();
    const list = [];
    snapshot.forEach(doc => {
      list.push(Object.assign({ id: doc.id }, doc.data()));
    });
    return list;
  }

  // Thêm 1 câu hỏi
  async function addExercise(ex) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');
    const id = ex.id || String(Date.now());
    const data = Object.assign({}, ex, {
      id: id,
      createdAt: ex.createdAt || new Date().toISOString()
    });
    await firestore.collection('exercises').doc(id).set(data);
    return data;
  }

  // Cập nhật 1 câu hỏi
  async function updateExercise(id, updates) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');
    await firestore.collection('exercises').doc(id).set(updates, { merge: true });
  }

  // Xóa 1 câu hỏi
  async function deleteExercise(id) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');
    await firestore.collection('exercises').doc(id).delete();
  }

  // Xóa nhiều câu hỏi
  async function batchDeleteExercises(ids, onProgress) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');

    const BATCH_SIZE = 400;
    for (let i = 0; i < ids.length; i += BATCH_SIZE) {
      const chunk = ids.slice(i, i + BATCH_SIZE);
      const batch = firestore.batch();
      chunk.forEach(id => {
        batch.delete(firestore.collection('exercises').doc(id));
      });
      await batch.commit();
      if (onProgress) {
        onProgress(Math.min(i + chunk.length, ids.length), ids.length);
      }
    }
  }

  // Nạp hàng loạt bài tập (Batch Write) - hỗ trợ cả LaTeX import và Migration
  async function batchUploadExercises(exercises, onProgress) {
    const firestore = initFirebase();
    if (!firestore) throw new Error('Chưa kết nối Firebase');

    const BATCH_SIZE = 400; // Giới hạn an toàn của Firestore (tối đa 500)
    let processed = 0;
    const total = exercises.length;

    for (let i = 0; i < total; i += BATCH_SIZE) {
      const chunk = exercises.slice(i, i + BATCH_SIZE);
      const batch = firestore.batch();

      chunk.forEach((ex, idx) => {
        const id = ex.id ? String(ex.id) : String(Date.now() + i + idx);
        const docRef = firestore.collection('exercises').doc(id);
        const data = {
          id: id,
          subject: ex.subject || 'Khác',
          chapter: ex.chapter || '',
          question: ex.question || '',
          choices: Array.isArray(ex.choices) ? ex.choices : [],
          solution: ex.solution || '',
          createdAt: ex.createdAt || new Date().toISOString()
        };
        batch.set(docRef, data, { merge: true });
      });

      await batch.commit();
      processed += chunk.length;
      if (onProgress) {
        onProgress(processed, total);
      }
    }
  }

  // Lưu cấu hình vào localStorage (dành cho Admin trên giao diện)
  function saveConfig(cfg) {
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      throw new Error('Cấu hình thiếu apiKey hoặc projectId');
    }
    localStorage.setItem('firebase_config', JSON.stringify({
      apiKey: cfg.apiKey.trim(),
      authDomain: (cfg.authDomain || `${cfg.projectId.trim()}.firebaseapp.com`).trim(),
      projectId: cfg.projectId.trim(),
      storageBucket: (cfg.storageBucket || `${cfg.projectId.trim()}.appspot.com`).trim(),
      messagingSenderId: (cfg.messagingSenderId || '').trim(),
      appId: (cfg.appId || '').trim()
    }));
    app = null;
    db = null;
  }

  function clearConfig() {
    localStorage.removeItem('firebase_config');
    app = null;
    db = null;
  }

  // Export module
  global.FBService = {
    getConfig,
    isConfigured,
    initFirebase,
    fetchSummary,
    updateSummary,
    fetchExercisesPage,
    fetchAllExercisesForSubject,
    addExercise,
    updateExercise,
    deleteExercise,
    batchDeleteExercises,
    batchUploadExercises,
    saveConfig,
    clearConfig
  };

})(window);
