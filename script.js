[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: // ============================================
// MEGA PHOTO EDITOR PRO – ЯДРО
// Версия 3.0 (Полнофункциональный редактор)
// ============================================

// Глобальное состояние приложения
const AppState = {
    initialized: false,
    currentTool: 'move',
    currentLayer: null,
    layers: [],
    history: [],
    historyIndex: -1,
    canvasWidth: 1920,
    canvasHeight: 1080,
    zoom: 1,
    panX: 0,
    panY: 0,
    foregroundColor: '#000000',
    backgroundColor: '#ffffff',
    brushSize: 20,
    brushHardness: 100,
    brushOpacity: 100,
    brushFlow: 100,
    activeTab: 'layers',
    settings: {
        autoSave: false,
        autoSaveInterval: 5,
        historySteps: 50,
        theme: 'dark',
        language: 'ru',
        hardwareAccel: true,
    },
    isDrawing: false,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    selection: null,
    clipboard: null,
    guides: [],
    rulersVisible: true,
    gridVisible: false,
    snapping: true,
    tools: {},
    filters: {},
    adjustments: {},
};

// ===== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ =====
document.addEventListener('DOMContentLoaded', () => {
    // Показываем загрузку
    const loadingScreen = document.getElementById('loading-screen');
    const progressBar = document.getElementById('loading-progress');
    const statusText = document.getElementById('loading-status');
    const appContainer = document.getElementById('app-container');

    // Имитация загрузки модулей
    let progress = 0;
    const steps = [
        { text: 'Загрузка модулей...', value: 10 },
        { text: 'Инициализация холстов...', value: 30 },
        { text: 'Загрузка инструментов...', value: 50 },
        { text: 'Подготовка фильтров...', value: 70 },
        { text: 'Настройка интерфейса...', value: 90 },
        { text: 'Готово!', value: 100 },
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
        if (stepIndex < steps.length) {
            const step = steps[stepIndex];
            statusText.textContent = step.text;
            progressBar.style.width = step.value + '%';
            stepIndex++;
        } else {
            clearInterval(interval);
            // Скрываем загрузку и показываем приложение
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                appContainer.style.display = 'flex';
                initApp();
            }, 500);
        }
    }, 300);
});

// ===== ОСНОВНАЯ ИНИЦИАЛИЗАЦИЯ =====
function initApp() {
    console.log('Инициализация приложения...');
    AppState.initialized = true;

    // Получаем ссылки на холсты
    AppState.canvas = {
        background: document.getElementById('canvas-background'),
        main: document.getElementById('canvas-main'),
        overlay: document.getElementById('canvas-overlay'),
        selection: document.getElementById('canvas-selection'),
        guides: document.getElementById('canvas-guides'),
        canvas3d: document.getElementById('canvas-3d'),
    };

    // Получаем контексты
    AppState.ctx = {
        background: AppState.canvas.background.getContext('2d'),
        main: AppState.canvas.main.getContext('2d'),
        overlay: AppState.canvas.overlay.getContext('2d'),
        selection: AppState.canvas.selection.getContext('2d'),
        guides: AppState.canvas.guides.getContext('2d'),
        canvas3d: AppState.canvas.canvas3d.getContext('2d'),
    };

    // Устанавливаем размеры холстов
    resizeCanvases();

    // Загружаем инструменты
    initTools();

    // Загружаем фильтры
    initFilters();

    // Настраиваем обработчики событий
    bindEvents();

    // Создаём начальный слой (пустой)
    createNewLayer('Фоновый слой', true);

    // Обновляем интерфейс
    updateUI();

    // Загружаем настройки из localStorage
    loadSettings();

    console.log('Приложение готово!');
}

// ===== ИЗМЕНЕНИЕ РАЗМЕРОВ ХОЛСТОВ =====
function resizeCanvases() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: const height = container.clientHeight;

    // Основные холсты занимают всю область
    Object.values(AppState.canvas).forEach(canvas => {
        if (canvas) {
            canvas.width = width;
            canvas.height = height;
        }
    });

    // Обновляем отображение слоёв
    renderLayers();
}

// ===== ИНИЦИАЛИЗАЦИЯ ИНСТРУМЕНТОВ =====
function initTools() {
    // Базовые инструменты
    AppState.tools = {
        move: {
            name: 'Перемещение',
            cursor: 'grab',
            onMouseDown: (e) => startDrag(e),
            onMouseMove: (e) => onDrag(e),
            onMouseUp: () => endDrag(),
        },
        hand: {
            name: 'Рука',
            cursor: 'grab',
            onMouseDown: (e) => startPan(e),
            onMouseMove: (e) => onPan(e),
            onMouseUp: () => endPan(),
        },
        zoom: {
            name: 'Масштаб',
            cursor: 'zoom-in',
            onClick: (e) => handleZoom(e),
        },
        brush: {
            name: 'Кисть',
            cursor: 'crosshair',
            onMouseDown: (e) => startBrush(e),
            onMouseMove: (e) => drawBrush(e),
            onMouseUp: () => endBrush(),
        },
        pencil: {
            name: 'Карандаш',
            cursor: 'crosshair',
            onMouseDown: (e) => startPencil(e),
            onMouseMove: (e) => drawPencil(e),
            onMouseUp: () => endPencil(),
        },
        eraser: {
            name: 'Ластик',
            cursor: 'crosshair',
            onMouseDown: (e) => startEraser(e),
            onMouseMove: (e) => drawEraser(e),
            onMouseUp: () => endEraser(),
        },
        bucket: {
            name: 'Заливка',
            cursor: 'cell',
            onClick: (e) => floodFill(e),
        },
        gradient: {
            name: 'Градиент',
            cursor: 'crosshair',
            onMouseDown: (e) => startGradient(e),
            onMouseUp: (e) => applyGradient(e),
        },
        eyedropper: {
            name: 'Пипетка',
            cursor: 'cell',
            onClick: (e) => pickColor(e),
        },
        text: {
            name: 'Текст',
            cursor: 'text',
            onClick: (e) => addText(e),
        },
        'rect-select': {
            name: 'Прямоугольное выделение',
            cursor: 'crosshair',
            onMouseDown: (e) => startRectSelect(e),
            onMouseMove: (e) => updateRectSelect(e),
            onMouseUp: (e) => endRectSelect(e),
        },
        lasso: {
            name: 'Лассо',
            cursor: 'crosshair',
            onMouseDown: (e) => startLasso(e),
            onMouseMove: (e) => updateLasso(e),
            onMouseUp: (e) => endLasso(e),
        },
        'magic-wand': {
            name: 'Волшебная палочка',
            cursor: 'cell',
            onClick: (e) => magicWand(e),
        },
        crop: {
            name: 'Кадрирование',
            cursor: 'crosshair',
            onMouseDown: (e) => startCrop(e),
            onMouseMove: (e) => updateCrop(e),
            onMouseUp: (e) => applyCrop(e),
        },
        'clone-stamp': {
            name: 'Штамп',
            cursor: 'crosshair',
            onMouseDown: (e) => startClone(e),
            onMouseMove: (e) => drawClone(e),
            onMouseUp: () => endClone(),
        },
        healing: {
            name: 'Восстанавливающая кисть',
            cursor: 'crosshair',
            onMouseDown: (e) => startHealing(e),
            onMouseMove: (e) => drawHealing(e),
            onMouseUp: () => endHealing(),
        },
        'red-eye': {
            name: 'Красные глаза',
            cursor: 'crosshair',
            onClick: (e) => removeRedEye(e),
        },
        blur: {
            name: 'Размытие',
            cursor: 'crosshair',
            onMouseDown: (e) => startBlur(e),
            onMouseMove: (e) => drawBlur(e),
            onMouseUp: () => endBlur(),
        },
        sharpen: {
            name: 'Резкость',
            cursor: 'crosshair',
            onMouseDown: (e) => startSharpen(e),
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: onMouseMove: (e) => drawSharpen(e),
            onMouseUp: () => endSharpen(),
        },
        dodge: {
            name: 'Осветлитель',
            cursor: 'crosshair',
            onMouseDown: (e) => startDodge(e),
            onMouseMove: (e) => drawDodge(e),
            onMouseUp: () => endDodge(),
        },
        burn: {
            name: 'Затемнитель',
            cursor: 'crosshair',
            onMouseDown: (e) => startBurn(e),
            onMouseMove: (e) => drawBurn(e),
            onMouseUp: () => endBurn(),
        },
        sponge: {
            name: 'Губка',
            cursor: 'crosshair',
            onMouseDown: (e) => startSponge(e),
            onMouseMove: (e) => drawSponge(e),
            onMouseUp: () => endSponge(),
        },
        pen: {
            name: 'Перо',
            cursor: 'crosshair',
            onMouseDown: (e) => startPen(e),
            onMouseMove: (e) => updatePen(e),
            onMouseUp: (e) => endPen(e),
        },
        rectangle: {
            name: 'Прямоугольник',
            cursor: 'crosshair',
            onMouseDown: (e) => startShape(e, 'rectangle'),
            onMouseMove: (e) => updateShape(e),
            onMouseUp: (e) => endShape(e),
        },
        ellipse: {
            name: 'Эллипс',
            cursor: 'crosshair',
            onMouseDown: (e) => startShape(e, 'ellipse'),
            onMouseMove: (e) => updateShape(e),
            onMouseUp: (e) => endShape(e),
        },
        line: {
            name: 'Линия',
            cursor: 'crosshair',
            onMouseDown: (e) => startShape(e, 'line'),
            onMouseMove: (e) => updateShape(e),
            onMouseUp: (e) => endShape(e),
        },
        'ai-remove-bg': {
            name: 'Удаление фона (ИИ)',
            cursor: 'pointer',
            onClick: () => aiRemoveBackground(),
        },
        'ai-upscale': {
            name: 'Увеличение (ИИ)',
            cursor: 'pointer',
            onClick: () => aiUpscale(),
        },
    };

    // Привязываем обработчики к кнопкам
    document.querySelectorAll('.tool-btn').forEach(btn => {
        const tool = btn.dataset.tool;
        if (tool && AppState.tools[tool]) {
            btn.addEventListener('click', () => setActiveTool(tool));
        }
    });

    // Устанавливаем инструмент по умолчанию
    setActiveTool('move');
}

// ===== УСТАНОВКА АКТИВНОГО ИНСТРУМЕНТА =====
function setActiveTool(toolId) {
    if (!AppState.tools[toolId]) return;

    // Снимаем активный класс со всех кнопок
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Добавляем активный класс текущей кнопке
    const activeBtn = document.querySelector(`.tool-btn[data-tool="${toolId}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Устанавливаем курсор для холста
    const canvas = AppState.canvas.main;
    canvas.style.cursor = AppState.tools[toolId].cursor || 'default';

    // Сохраняем текущий инструмент
    AppState.currentTool = toolId;

    // Обновляем свойства инструмента в правой панели
    updateToolProperties(toolId);
}

// ===== ОБНОВЛЕНИЕ СВОЙСТВ ИНСТРУМЕНТА =====
function updateToolProperties(toolId) {
    // Скрываем все группы свойств
    document.querySelectorAll('.property-group').forEach(group => {
        group.style.display = 'none';
    });

    // Показываем соответствующую группу
    if (toolId === 'brush'  toolId === 'pencil'  toolId === 'eraser'  toolId === 'clone-stamp'  toolId === 'healing') {
        document.getElementById('brush-properties').style.display = 'block';
    } else if (toolId === 'text') {
        document.getElementById('text-properties').style.display = 'block';
    } else if (toolId === 'gradient') {
        document.getElementById('gradient-properties').style.display = 'block';
    } else if (toolId === 'rectangle'  toolId === 'ellipse'  toolId === 'line') {
        document.getElementById('shape-properties').style.display = 'block';
    } else if (toolId.startsWith('3d-')) {
        document.
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: getElementById('3d-properties').style.display = 'block';
    } else if (toolId.startsWith('ai-')) {
        // Для ИИ инструментов можно показывать общие свойства или скрывать
    }
}

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====
function bindEvents() {
    const canvas = AppState.canvas.main;

    // Мышиные события
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);

    // Колесико для масштабирования
    canvas.addEventListener('wheel', onWheel, { passive: false });

    // Drag & drop
    canvas.addEventListener('dragover', (e) => e.preventDefault());
    canvas.addEventListener('drop', onDrop);

    // Контекстное меню (отключаем стандартное)
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Клавиатура
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Изменение размера окна
    window.addEventListener('resize', () => {
        resizeCanvases();
        renderLayers();
    });

    // Кнопки управления холстом
    document.getElementById('zoom-in').addEventListener('click', () => zoomIn());
    document.getElementById('zoom-out').addEventListener('click', () => zoomOut());
    document.getElementById('fit-screen').addEventListener('click', fitToScreen);
    document.getElementById('actual-size').addEventListener('click', actualSize);
    document.getElementById('toggle-grid').addEventListener('click', toggleGrid);
    document.getElementById('toggle-rulers').addEventListener('click', toggleRulers);
    document.getElementById('toggle-guides').addEventListener('click', toggleGuides);
    document.getElementById('toggle-snapping').addEventListener('click', toggleSnapping);

    // Кнопки меню
    document.querySelectorAll('[data-menu]').forEach(btn => {
        btn.addEventListener('click', (e) => showMenu(e));
    });

    // Кнопки сайдбаров
    document.querySelectorAll('.sidebar-toggle').forEach(btn => {
        btn.addEventListener('click', (e) => toggleSidebar(e));
    });

    // Переключение вкладок в правой панели
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => switchTab(e));
    });

    // Кнопки слоёв
    document.getElementById('new-layer').addEventListener('click', () => createNewLayer('Новый слой'));
    document.getElementById('duplicate-layer').addEventListener('click', duplicateLayer);
    document.getElementById('delete-layer').addEventListener('click', deleteLayer);
    document.getElementById('merge-layers').addEventListener('click', mergeLayers);
    document.getElementById('flatten-image').addEventListener('click', flattenImage);

    // Цвета
    document.getElementById('fg-color').addEventListener('click', () => openColorPicker('foreground'));
    document.getElementById('bg-color').addEventListener('click', () => openColorPicker('background'));
    document.getElementById('swap-colors').addEventListener('click', swapColors);
    document.getElementById('default-colors').addEventListener('click', defaultColors);

    // Ползунки кисти
    document.getElementById('brush-size').addEventListener('input', (e) => {
        AppState.brushSize = parseInt(e.target.value);
        document.getElementById('brush-size-value').textContent = AppState.brushSize + 'px';
    });
    document.getElementById('brush-hardness').addEventListener('input', (e) => {
        AppState.brushHardness = parseInt(e.target.value);
        document.getElementById('brush-hardness-value').textContent = AppState.brushHardness + '%';
    });
    document.getElementById('brush-opacity').addEventListener('input', (e) => {
        AppState.brushOpacity = parseInt(e.target.value);
        document.getElementById('brush-opacity-value').textContent = AppState.brushOpacity + '%';
    });
    document.getElementById('brush-flow').addEventListener('input', (e) => {
        AppState.brushFlow = parseInt(e.target.value);
        document.
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: getElementById('brush-flow-value').textContent = AppState.brushFlow + '%';
    });

    // Модальные окна
    document.getElementById('newProjectBtn').addEventListener('click', () => openModal('new-document-modal'));
    document.getElementById('openBtn').addEventListener('click', () => openModal('open-file-modal'));
    document.getElementById('exportBtn').addEventListener('click', () => openModal('export-modal'));
    document.getElementById('settingsBtn').addEventListener('click', () => openModal('settings-modal'));
    document.querySelectorAll('.modal-close, .cancel').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    document.getElementById('modal-overlay').addEventListener('click', closeModal);
    document.getElementById('create-document').addEventListener('click', createNewDocument);
    document.getElementById('open-file').addEventListener('click', openFile);
    document.getElementById('export-file').addEventListener('click', exportFile);
    document.getElementById('save-settings').addEventListener('click', saveSettings);

    // Перетаскивание файлов
    const dropZone = document.getElementById('file-drop-area');
    dropZone.addEventListener('click', () => document.getElementById('file-input').click());
    document.getElementById('file-input').addEventListener('change', handleFileSelect);
}

// ===== ОБРАБОТЧИКИ МЫШИ =====
function onMouseDown(e) {
    if (!AppState.initialized) return;
    const tool = AppState.tools[AppState.currentTool];
    if (tool && tool.onMouseDown) {
        tool.onMouseDown(e);
    }
    AppState.isDrawing = true;
}

function onMouseMove(e) {
    if (!AppState.initialized) return;
    const tool = AppState.tools[AppState.currentTool];
    if (tool && tool.onMouseMove) {
        tool.onMouseMove(e);
    }
    updateCursorPosition(e);
}

function onMouseUp(e) {
    if (!AppState.initialized) return;
    const tool = AppState.tools[AppState.currentTool];
    if (tool && tool.onMouseUp) {
        tool.onMouseUp(e);
    }
    AppState.isDrawing = false;
}

function onMouseLeave() {
    // Сброс состояния рисования при выходе мыши
    AppState.isDrawing = false;
}

function onWheel(e) {
    e.preventDefault();
    if (e.ctrlKey) {
        // Масштабирование
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        const zoomFactor = Math.pow(1.1, delta);
        const newZoom = AppState.zoom * zoomFactor;
        setZoom(newZoom, e.clientX, e.clientY);
    } else {
        // Панорамирование
        AppState.panX -= e.deltaX;
        AppState.panY -= e.deltaY;
        applyTransform();
    }
}

function onDrop(e) {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

// ===== ОБРАБОТЧИКИ КЛАВИАТУРЫ =====
function onKeyDown(e) {
    // Отмена действия
    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
    }
    // Повтор действия
    if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        redo();
    }
    // Копирование
    if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        copySelection();
    }
    // Вставка
    if (e.ctrlKey && e.key === 'v') {
        e.preventDefault();
        paste();
    }
    // Вырезать
    if (e.ctrlKey && e.key === 'x') {
        e.preventDefault();
        cutSelection();
    }
    // Удалить
    if (e.key === 'Delete') {
        deleteSelection();
    }
    // Сохранить
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveProject();
    }
    // Открыть
    if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        openModal('open-file-modal');
    }
    // Новый
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        openModal('new-document-modal');
    }
    // Пробел – временно рука
    if (e.key === ' ' && !e.repeat) {
        setActiveTool('hand');
    }
    // Клавиши инструментов
    const toolKeys = {
        'v': 'move',
        'h': 'hand',
        'z': 'zoom',
        'b': 'brush',
        'e': 'eraser',
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: 'g': 'gradient',
        't': 'text',
        'm': 'rect-select',
        'l': 'lasso',
        'w': 'magic-wand',
        'c': 'crop',
        's': 'clone-stamp',
        'j': 'healing',
        'o': 'dodge',
        'p': 'pen',
        'u': 'rectangle',
    };
    if (toolKeys[e.key] && !e.ctrlKey && !e.altKey && !e.metaKey) {
        setActiveTool(toolKeys[e.key]);
    }
}

function onKeyUp(e) {
    if (e.key === ' ') {
        // Возвращаем предыдущий инструмент (здесь можно сохранять последний)
        setActiveTool('move');
    }
}

// ===== ИНСТРУМЕНТ: ПЕРЕМЕЩЕНИЕ СЛОЯ =====
function startDrag(e) {
    if (!AppState.currentLayer) return;
    AppState.isDragging = true;
    const pos = getCanvasCoordinates(e);
    AppState.dragStartX = pos.x;
    AppState.dragStartY = pos.y;
    AppState.layerStartX = AppState.currentLayer.x || 0;
    AppState.layerStartY = AppState.currentLayer.y || 0;
}

function onDrag(e) {
    if (!AppState.isDragging || !AppState.currentLayer) return;
    const pos = getCanvasCoordinates(e);
    const dx = pos.x - AppState.dragStartX;
    const dy = pos.y - AppState.dragStartY;
    AppState.currentLayer.x = AppState.layerStartX + dx;
    AppState.currentLayer.y = AppState.layerStartY + dy;
    renderLayers();
}

function endDrag() {
    AppState.isDragging = false;
    saveToHistory();
}

// ===== ИНСТРУМЕНТ: РУКА (ПАНОРАМА) =====
function startPan(e) {
    AppState.isPanning = true;
    AppState.panStartX = e.clientX;
    AppState.panStartY = e.clientY;
    AppState.panStartPanX = AppState.panX;
    AppState.panStartPanY = AppState.panY;
    AppState.canvas.main.style.cursor = 'grabbing';
}

function onPan(e) {
    if (!AppState.isPanning) return;
    const dx = e.clientX - AppState.panStartX;
    const dy = e.clientY - AppState.panStartY;
    AppState.panX = AppState.panStartPanX + dx;
    AppState.panY = AppState.panStartPanY + dy;
    applyTransform();
}

function endPan() {
    AppState.isPanning = false;
    AppState.canvas.main.style.cursor = 'grab';
}

// ===== МАСШТАБИРОВАНИЕ =====
function setZoom(zoom, clientX, clientY) {
    // Ограничения
    zoom = Math.min(10, Math.max(0.1, zoom));
    const oldZoom = AppState.zoom;
    AppState.zoom = zoom;

    // Корректировка панорамы, чтобы точка под курсором оставалась на месте
    if (clientX !== undefined && clientY !== undefined) {
        const rect = AppState.canvas.main.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        AppState.panX = x - (x - AppState.panX) * (zoom / oldZoom);
        AppState.panY = y - (y - AppState.panY) * (zoom / oldZoom);
    }

    applyTransform();
    document.getElementById('zoom-level').textContent = Math.round(zoom * 100) + '%';
}

function zoomIn() {
    setZoom(AppState.zoom * 1.1);
}

function zoomOut() {
    setZoom(AppState.zoom / 1.1);
}

function fitToScreen() {
    if (!AppState.currentLayer) return;
    const container = document.getElementById('canvas-container');
    const w = container.clientWidth;
    const h = container.clientHeight;
    const imgW = AppState.canvasWidth;
    const imgH = AppState.canvasHeight;
    const zoom = Math.min(w / imgW, h / imgH) * 0.9;
    AppState.zoom = zoom;
    AppState.panX = (w - imgW * zoom) / 2;
    AppState.panY = (h - imgH * zoom) / 2;
    applyTransform();
    document.getElementById('zoom-level').textContent = Math.round(zoom * 100) + '%';
}

function actualSize() {
    AppState.zoom = 1;
    AppState.panX = 0;
    AppState.panY = 0;
    applyTransform();
    document.getElementById('zoom-level').textContent = '100%';
}

function applyTransform() {
    // Применяем трансформацию ко всем холстам
    const transform = translate(${AppState.panX}px, ${AppState.panY}px) scale(${AppState.zoom});
    Object.values(AppState.canvas).forEach(canvas => {
        if (canvas) {
            canvas.style.transform = transform;
        }
    });
}

// ===== КООРДИНАТЫ НА ХОЛСТЕ =====
function getCanvasCoordinates(e) {
    const rect = AppState.canvas.main.getBoundingClientRect();
    const x = (e.
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: clientX - rect.left - AppState.panX) / AppState.zoom;
    const y = (e.clientY - rect.top - AppState.panY) / AppState.zoom;
    return { x, y };
}

// ===== ИНСТРУМЕНТ: КИСТЬ =====
function startBrush(e) {
    if (e.button !== 0) return; // Только левая кнопка
    AppState.isDrawing = true;
    const pos = getCanvasCoordinates(e);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
    // Начинаем новый путь
    AppState.ctx.main.beginPath();
    drawBrushDot(pos.x, pos.y);
}

function drawBrush(e) {
    if (!AppState.isDrawing) return;
    const pos = getCanvasCoordinates(e);
    drawBrushLine(AppState.lastX, AppState.lastY, pos.x, pos.y);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
}

function endBrush() {
    AppState.isDrawing = false;
    saveToHistory();
}

function drawBrushDot(x, y) {
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, AppState.brushSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = AppState.foregroundColor;
    ctx.globalAlpha = AppState.brushOpacity / 100;
    ctx.fill();
    ctx.restore();
}

function drawBrushLine(x1, y1, x2, y2) {
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = AppState.foregroundColor;
    ctx.lineWidth = AppState.brushSize;
    ctx.lineCap = 'round';
    ctx.globalAlpha = AppState.brushOpacity / 100;
    ctx.stroke();
    ctx.restore();
}

// ===== ИНСТРУМЕНТ: КАРАНДАШ =====
function startPencil(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
    const pos = getCanvasCoordinates(e);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
    drawPencilDot(pos.x, pos.y);
}

function drawPencil(e) {
    if (!AppState.isDrawing) return;
    const pos = getCanvasCoordinates(e);
    drawPencilLine(AppState.lastX, AppState.lastY, pos.x, pos.y);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
}

function endPencil() {
    AppState.isDrawing = false;
    saveToHistory();
}

function drawPencilDot(x, y) {
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    ctx.save();
    ctx.fillStyle = AppState.foregroundColor;
    ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
    ctx.restore();
}

function drawPencilLine(x1, y1, x2, y2) {
    // Для карандаша рисуем точки с интервалом 1px
    const distance = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.round(distance));
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        drawPencilDot(x, y);
    }
}

// ===== ИНСТРУМЕНТ: ЛАСТИК =====
function startEraser(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
    const pos = getCanvasCoordinates(e);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
    eraseDot(pos.x, pos.y);
}

function drawEraser(e) {
    if (!AppState.isDrawing) return;
    const pos = getCanvasCoordinates(e);
    eraseLine(AppState.lastX, AppState.lastY, pos.x, pos.y);
    AppState.lastX = pos.x;
    AppState.lastY = pos.y;
}

function endEraser() {
    AppState.isDrawing = false;
    saveToHistory();
}

function eraseDot(x, y) {
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, AppState.brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function eraseLine(x1, y1, x2, y2) {
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = AppState.brushSize;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
}

// ===== ИНСТРУМЕНТ: ЗАЛИВКА =====
function floodFill(e) {
    const pos = getCanvasCoordinates(e);
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: const imageData = ctx.getImageData(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    const targetColor = getPixelColor(imageData, pos.x, pos.y);
    const fillColor = hexToRgba(AppState.foregroundColor, AppState.brushOpacity / 100);

    if (colorsMatch(targetColor, fillColor)) return;

    const stack = [{ x: Math.floor(pos.x), y: Math.floor(pos.y) }];
    const width = AppState.canvasWidth;
    const height = AppState.canvasHeight;

    while (stack.length) {
        const { x, y } = stack.pop();
        if (x < 0  x >= width  y < 0 || y >= height) continue;
        const index = (y * width + x) * 4;
        if (!colorsMatch([imageData.data[index], imageData.data[index+1], imageData.data[index+2], imageData.data[index+3]], targetColor)) continue;

        // Закрашиваем
        imageData.data[index] = fillColor[0];
        imageData.data[index+1] = fillColor[1];
        imageData.data[index+2] = fillColor[2];
        imageData.data[index+3] = fillColor[3];

        // Добавляем соседей
        stack.push({ x: x+1, y });
        stack.push({ x: x-1, y });
        stack.push({ x, y: y+1 });
        stack.push({ x, y: y-1 });
    }

    ctx.putImageData(imageData, 0, 0);
    saveToHistory();
}

function getPixelColor(imageData, x, y) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0  x >= AppState.canvasWidth  y < 0 || y >= AppState.canvasHeight) return [0,0,0,0];
    const index = (y * AppState.canvasWidth + x) * 4;
    return [
        imageData.data[index],
        imageData.data[index+1],
        imageData.data[index+2],
        imageData.data[index+3]
    ];
}

function colorsMatch(a, b, tolerance = 0) {
    return Math.abs(a[0]-b[0]) <= tolerance &&
           Math.abs(a[1]-b[1]) <= tolerance &&
           Math.abs(a[2]-b[2]) <= tolerance &&
           Math.abs(a[3]-b[3]) <= tolerance;
}

function hexToRgba(hex, alpha = 1) {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    return [r, g, b, Math.round(alpha * 255)];
}

// ===== ИНСТРУМЕНТ: ГРАДИЕНТ =====
let gradientStart = null;
function startGradient(e) {
    if (e.button !== 0) return;
    gradientStart = getCanvasCoordinates(e);
}

function applyGradient(e) {
    if (!gradientStart) return;
    const end = getCanvasCoordinates(e);
    const ctx = AppState.ctx.main;
    const gradient = ctx.createLinearGradient(gradientStart.x, gradientStart.y, end.x, end.y);
    // Получаем цвета из интерфейса (пока заглушка)
    gradient.addColorStop(0, '#ff0000');
    gradient.addColorStop(1, '#0000ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    gradientStart = null;
    saveToHistory();
}

// ===== ИНСТРУМЕНТ: ПИПЕТКА =====
function pickColor(e) {
    const pos = getCanvasCoordinates(e);
    if (!AppState.currentLayer) return;
    const ctx = AppState.ctx.main;
    const pixel = ctx.getImageData(pos.x, pos.y, 1, 1).data;
    const hex = '#' + ((1 << 24) + (pixel[0] << 16) + (pixel[1] << 8) + pixel[2]).toString(16).slice(1);
    AppState.foregroundColor = hex;
    document.getElementById('fg-color').style.backgroundColor = hex;
}

// ===== ИНСТРУМЕНТ: ТЕКСТ =====
function addText(e) {
    const pos = getCanvasCoordinates(e);
    // Здесь должно быть диалоговое окно для ввода текста
    const text = prompt('Введите текст:', 'Текст');
    if (text) {
        const ctx = AppState.ctx.main;
        ctx.font = '36px Arial';
        ctx.fillStyle = AppState.foregroundColor;
        ctx.fillText(text, pos.x, pos.y);
        saveToHistory();
    }
}

// ===== ИНСТРУМЕНТ: ПРЯМОУГОЛЬНОЕ ВЫДЕЛЕНИЕ =====
let selectionStart = null;
let selectionRect = null;
function startRectSelect(e) {
    if (e.button !== 0) return;
    selectionStart = getCanvasCoordinates(e);
}

function updateRectSelect(e) {
    if (!selectionStart) return;
    const pos = getCanvasCoordinates(e);
    const x = Math.min(selectionStart.x, pos.x);
    const y = Math.min(selectionStart.y, pos.y);
    const w = Math.abs(pos.x - selectionStart.x);
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: const h = Math.abs(pos.y - selectionStart.y);
    selectionRect = { x, y, w, h };
    drawSelectionOverlay();
}

function endRectSelect(e) {
    if (selectionRect) {
        AppState.selection = selectionRect;
    }
    selectionStart = null;
    selectionRect = null;
    drawSelectionOverlay();
}

function drawSelectionOverlay() {
    const ctx = AppState.ctx.selection;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (AppState.selection) {
        const { x, y, w, h } = AppState.selection;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
    }
}

// ===== ИНСТРУМЕНТ: ЛАССО =====
let lassoPoints = [];
function startLasso(e) {
    if (e.button !== 0) return;
    lassoPoints = [getCanvasCoordinates(e)];
}

function updateLasso(e) {
    if (lassoPoints.length === 0) return;
    lassoPoints.push(getCanvasCoordinates(e));
    drawLassoOverlay();
}

function endLasso(e) {
    if (lassoPoints.length > 2) {
        // Замыкаем контур
        lassoPoints.push(lassoPoints[0]);
        // Преобразуем в выделение (пока просто сохраняем)
        AppState.selection = { type: 'polygon', points: lassoPoints };
    }
    lassoPoints = [];
    drawSelectionOverlay();
}

function drawLassoOverlay() {
    const ctx = AppState.ctx.selection;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (lassoPoints.length > 1) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(lassoPoints[0].x, lassoPoints[0].y);
        for (let i = 1; i < lassoPoints.length; i++) {
            ctx.lineTo(lassoPoints[i].x, lassoPoints[i].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

// ===== ИНСТРУМЕНТ: ВОЛШЕБНАЯ ПАЛОЧКА =====
function magicWand(e) {
    const pos = getCanvasCoordinates(e);
    // Простейшая реализация: выделяем область с похожим цветом (заглушка)
    alert('Волшебная палочка: выделение области с похожим цветом (будет доработано)');
}

// ===== ИНСТРУМЕНТ: КАДРИРОВАНИЕ =====
let cropStart = null;
let cropRect = null;
function startCrop(e) {
    if (e.button !== 0) return;
    cropStart = getCanvasCoordinates(e);
}

function updateCrop(e) {
    if (!cropStart) return;
    const pos = getCanvasCoordinates(e);
    const x = Math.min(cropStart.x, pos.x);
    const y = Math.min(cropStart.y, pos.y);
    const w = Math.abs(pos.x - cropStart.x);
    const h = Math.abs(pos.y - cropStart.y);
    cropRect = { x, y, w, h };
    drawCropOverlay();
}

function endCrop(e) {
    if (cropRect) {
        applyCrop();
    }
    cropStart = null;
    cropRect = null;
}

function drawCropOverlay() {
    const ctx = AppState.ctx.overlay;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (cropRect) {
        const { x, y, w, h } = cropRect;
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
        ctx.clearRect(x, y, w, h);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
    }
}

function applyCrop() {
    if (!cropRect || !AppState.currentLayer) return;
    const { x, y, w, h } = cropRect;
    // Создаём временный холст
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = w;
    tempCanvas.height = h;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(AppState.canvas.main, x, y, w, h, 0, 0, w, h);

    // Очищаем основной холст и рисуем обрезанное изображение
    AppState.ctx.main.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    AppState.ctx.main.drawImage(tempCanvas, 0, 0);

    // Обновляем размеры документа
    AppState.canvasWidth = w;
    AppState.canvasHeight = h;
    AppState.canvas.main.width = w;
    AppState.canvas.main.height = h;

    saveToHistory();
}

// ===== ИНСТРУМЕНТ: ШТАМП =====
let cloneSource = null;
function startClone(e) {
    if (e.button !== 0) return;
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: // Alt+клик для установки источника
    if (e.altKey) {
        const pos = getCanvasCoordinates(e);
        cloneSource = { x: pos.x, y: pos.y };
    } else {
        AppState.isDrawing = true;
    }
}

function drawClone(e) {
    if (!AppState.isDrawing || !cloneSource) return;
    const pos = getCanvasCoordinates(e);
    // Копируем пиксели из источника в текущую позицию
    // (упрощённо, без учёта кисти)
    const ctx = AppState.ctx.main;
    const sourceX = cloneSource.x;
    const sourceY = cloneSource.y;
    const sourceData = ctx.getImageData(sourceX, sourceY, 1, 1).data;
    ctx.fillStyle = rgb(${sourceData[0]},${sourceData[1]},${sourceData[2]});
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, AppState.brushSize / 2, 0, Math.PI*2);
    ctx.fill();
}

function endClone() {
    AppState.isDrawing = false;
    saveToHistory();
}

// ===== ИНСТРУМЕНТ: ВОССТАНАВЛИВАЮЩАЯ КИСТЬ =====
function startHealing(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawHealing(e) {
    if (!AppState.isDrawing) return;
    const pos = getCanvasCoordinates(e);
    // Упрощённо: размытие области
    const ctx = AppState.ctx.main;
    const imageData = ctx.getImageData(pos.x - 5, pos.y - 5, 10, 10);
    // Просто усредняем (заглушка)
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, AppState.brushSize / 2, 0, Math.PI*2);
    ctx.fill();
}

function endHealing() {
    AppState.isDrawing = false;
    saveToHistory();
}

// ===== УДАЛЕНИЕ КРАСНЫХ ГЛАЗ =====
function removeRedEye(e) {
    const pos = getCanvasCoordinates(e);
    // Заглушка: просто затемняем красный
    alert('Удаление красных глаз (будет доработано)');
}

// ===== ИНСТРУМЕНТЫ КОРРЕКЦИИ =====
function startBlur(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawBlur(e) {
    if (!AppState.isDrawing) return;
    const pos = getCanvasCoordinates(e);
    // Применяем размытие по Гауссу к области (заглушка)
    const ctx = AppState.ctx.main;
    ctx.filter = 'blur(5px)';
    ctx.drawImage(ctx.canvas, pos.x - 10, pos.y - 10, 20, 20, pos.x - 10, pos.y - 10, 20, 20);
    ctx.filter = 'none';
}

function endBlur() {
    AppState.isDrawing = false;
    saveToHistory();
}

function startSharpen(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawSharpen(e) {
    if (!AppState.isDrawing) return;
    // Заглушка
}

function endSharpen() {
    AppState.isDrawing = false;
    saveToHistory();
}

function startDodge(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawDodge(e) {
    if (!AppState.isDrawing) return;
    // Осветление (увеличиваем яркость)
    const pos = getCanvasCoordinates(e);
    const ctx = AppState.ctx.main;
    const imageData = ctx.getImageData(pos.x - 5, pos.y - 5, 10, 10);
    for (let i = 0; i < imageData.data.length; i += 4) {
        imageData.data[i] = Math.min(255, imageData.data[i] + 30);
        imageData.data[i+1] = Math.min(255, imageData.data[i+1] + 30);
        imageData.data[i+2] = Math.min(255, imageData.data[i+2] + 30);
    }
    ctx.putImageData(imageData, pos.x - 5, pos.y - 5);
}

function endDodge() {
    AppState.isDrawing = false;
    saveToHistory();
}

function startBurn(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawBurn(e) {
    if (!AppState.isDrawing) return;
    // Затемнение
    const pos = getCanvasCoordinates(e);
    const ctx = AppState.ctx.main;
    const imageData = ctx.getImageData(pos.x - 5, pos.y - 5, 10, 10);
    for (let i = 0; i < imageData.data.length; i += 4) {
        imageData.data[i] = Math.max(0, imageData.data[i] - 30);
        imageData.data[i+1] = Math.max(0, imageData.data[i+1] - 30);
        imageData.data[i+2] = Math.max(0, imageData.data[i+2] - 30);
    }
    ctx.putImageData(imageData, pos.x - 5, pos.y - 5);
}

function endBurn() {
    AppState.isDrawing = false;
    saveToHistory();
}

function startSponge(e) {
    if (e.button !== 0) return;
    AppState.isDrawing = true;
}

function drawSponge(e) {
    if (!AppState.
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: isDrawing) return;
    // Изменение насыщенности (заглушка)
}

function endSponge() {
    AppState.isDrawing = false;
    saveToHistory();
}

// ===== ИНСТРУМЕНТЫ ФИГУР =====
let shapeStart = null;
let currentShape = null;
function startShape(e, type) {
    if (e.button !== 0) return;
    shapeStart = getCanvasCoordinates(e);
    currentShape = { type, start: shapeStart, end: null };
}

function updateShape(e) {
    if (!shapeStart) return;
    const pos = getCanvasCoordinates(e);
    currentShape.end = pos;
    drawShapePreview();
}

function endShape(e) {
    if (currentShape && currentShape.end) {
        drawShape(currentShape);
    }
    shapeStart = null;
    currentShape = null;
}

function drawShapePreview() {
    const ctx = AppState.ctx.overlay;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (!currentShape || !currentShape.end) return;
    const { type, start, end } = currentShape;
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    if (type === 'rectangle') {
        const x = Math.min(start.x, end.x);
        const y = Math.min(start.y, end.y);
        const w = Math.abs(end.x - start.x);
        const h = Math.abs(end.y - start.y);
        ctx.rect(x, y, w, h);
    } else if (type === 'ellipse') {
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const rx = Math.abs(end.x - start.x) / 2;
        const ry = Math.abs(end.y - start.y) / 2;
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    } else if (type === 'line') {
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawShape(shape) {
    const ctx = AppState.ctx.main;
    const { type, start, end } = shape;
    ctx.strokeStyle = AppState.foregroundColor;
    ctx.fillStyle = AppState.foregroundColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (type === 'rectangle') {
        const x = Math.min(start.x, end.x);
        const y = Math.min(start.y, end.y);
        const w = Math.abs(end.x - start.x);
        const h = Math.abs(end.y - start.y);
        ctx.rect(x, y, w, h);
    } else if (type === 'ellipse') {
        const x = (start.x + end.x) / 2;
        const y = (start.y + end.y) / 2;
        const rx = Math.abs(end.x - start.x) / 2;
        const ry = Math.abs(end.y - start.y) / 2;
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    } else if (type === 'line') {
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
    }
    ctx.stroke();
    saveToHistory();
}

// ===== ИНСТРУМЕНТ: ПЕРО (заготовка) =====
let penPoints = [];
function startPen(e) {
    if (e.button !== 0) return;
    const pos = getCanvasCoordinates(e);
    penPoints = [pos];
}

function updatePen(e) {
    if (penPoints.length === 0) return;
    const pos = getCanvasCoordinates(e);
    penPoints.push(pos);
    drawPenPreview();
}

function endPen(e) {
    if (penPoints.length > 1) {
        drawPenPath();
    }
    penPoints = [];
}

function drawPenPreview() {
    const ctx = AppState.ctx.overlay;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (penPoints.length < 2) return;
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(penPoints[0].x, penPoints[0].y);
    for (let i = 1; i < penPoints.length; i++) {
        ctx.lineTo(penPoints[i].x, penPoints[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawPenPath() {
    const ctx = AppState.ctx.main;
    ctx.strokeStyle = AppState.foregroundColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(penPoints[0].x, penPoints[0].y);
    for (let i = 1; i < penPoints.length; i++) {
        ctx.lineTo(penPoints[i].x, penPoints[i].y);
    }
    ctx.stroke();
    saveToHistory();
}

// ===== ИИ-ИНСТРУМЕНТЫ (заглушки) =====
function aiRemoveBackground() {
    alert('ИИ: удаление фона (будет подключено через API)');
}

function aiUpscale() {
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: alert('ИИ: увеличение изображения (будет подключено через API)');
}

// ===== СЛОИ =====
function createNewLayer(name, isActive = false) {
    const layer = {
        id: 'layer_' + Date.now(),
        name: name,
        visible: true,
        locked: false,
        opacity: 100,
        fill: 100,
        blendMode: 'normal',
        x: 0,
        y: 0,
        width: AppState.canvasWidth,
        height: AppState.canvasHeight,
        canvas: document.createElement('canvas'),
    };
    layer.canvas.width = AppState.canvasWidth;
    layer.canvas.height = AppState.canvasHeight;
    const ctx = layer.canvas.getContext('2d');
    ctx.fillStyle = 'transparent';
    ctx.clearRect(0, 0, layer.width, layer.height);

    AppState.layers.push(layer);

    if (isActive || AppState.layers.length === 1) {
        AppState.currentLayer = layer;
    }

    updateLayersList();
    renderLayers();
    saveToHistory();
}

function duplicateLayer() {
    if (!AppState.currentLayer) return;
    const layer = AppState.currentLayer;
    const newLayer = {
        ...layer,
        id: 'layer_' + Date.now(),
        name: layer.name + ' (копия)',
        canvas: document.createElement('canvas'),
    };
    newLayer.canvas.width = layer.width;
    newLayer.canvas.height = layer.height;
    const ctx = newLayer.canvas.getContext('2d');
    ctx.drawImage(layer.canvas, 0, 0);
    AppState.layers.push(newLayer);
    AppState.currentLayer = newLayer;
    updateLayersList();
    renderLayers();
    saveToHistory();
}

function deleteLayer() {
    if (AppState.layers.length <= 1) {
        alert('Нельзя удалить последний слой');
        return;
    }
    const index = AppState.layers.findIndex(l => l.id === AppState.currentLayer.id);
    if (index !== -1) {
        AppState.layers.splice(index, 1);
        AppState.currentLayer = AppState.layers[Math.max(0, index - 1)];
    }
    updateLayersList();
    renderLayers();
    saveToHistory();
}

function mergeLayers() {
    if (AppState.layers.length < 2) return;
    // Объединяем текущий слой с нижним
    const currentIndex = AppState.layers.findIndex(l => l.id === AppState.currentLayer.id);
    if (currentIndex > 0) {
        const below = AppState.layers[currentIndex - 1];
        const ctx = below.canvas.getContext('2d');
        ctx.drawImage(AppState.currentLayer.canvas, AppState.currentLayer.x, AppState.currentLayer.y);
        deleteLayer(); // удаляем текущий слой
    }
    saveToHistory();
}

function flattenImage() {
    if (AppState.layers.length === 0) return;
    // Создаём новый холст и рисуем все слои
    const flatCanvas = document.createElement('canvas');
    flatCanvas.width = AppState.canvasWidth;
    flatCanvas.height = AppState.canvasHeight;
    const ctx = flatCanvas.getContext('2d');
    AppState.layers.forEach(layer => {
        ctx.drawImage(layer.canvas, layer.x, layer.y);
    });
    // Заменяем слои одним
    AppState.layers = [{
        id: 'layer_flatten',
        name: 'Сведённый слой',
        visible: true,
        locked: false,
        opacity: 100,
        fill: 100,
        blendMode: 'normal',
        x: 0,
        y: 0,
        width: AppState.canvasWidth,
        height: AppState.canvasHeight,
        canvas: flatCanvas,
    }];
    AppState.currentLayer = AppState.layers[0];
    updateLayersList();
    renderLayers();
    saveToHistory();
}

function updateLayersList() {
    const container = document.getElementById('layers-list');
    container.innerHTML = '';
    AppState.layers.forEach(layer => {
        const div = document.createElement('div');
        div.className = layer-item ${layer.id === AppState.currentLayer?.id ? 'active' : ''};
        div.dataset.layerId = layer.id;
        div.innerHTML = `
            <div class="layer-preview"><i class="fas fa-image"></i></div>
            <div class="layer-details">
                <div class="layer-name"><input type="text" value="${layer.name}" readonly></div>
                <div class="layer-controls">
                    <button class="layer-visibility"><i class="fas ${layer.
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: visible ? 'fa-eye' : 'fa-eye-slash'}"></i></button>
                    <button class="layer-lock"><i class="fas ${layer.locked ? 'fa-lock' : 'fa-lock-open'}"></i></button>
                    <button class="layer-menu"><i class="fas fa-ellipsis-v"></i></button>
                </div>
            </div>
        `;
        container.appendChild(div);

        // Обработчики для кнопок слоя
        const visBtn = div.querySelector('.layer-visibility');
        visBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            layer.visible = !layer.visible;
            visBtn.innerHTML = <i class="fas ${layer.visible ? 'fa-eye' : 'fa-eye-slash'}"></i>;
            renderLayers();
        });

        const lockBtn = div.querySelector('.layer-lock');
        lockBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            layer.locked = !layer.locked;
            lockBtn.innerHTML = <i class="fas ${layer.locked ? 'fa-lock' : 'fa-lock-open'}"></i>;
        });

        div.addEventListener('click', () => {
            AppState.currentLayer = layer;
            updateLayersList();
        });
    });
}

function renderLayers() {
    // Очищаем основной холст
    AppState.ctx.main.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);

    // Рисуем все видимые слои в порядке снизу вверх
    AppState.layers.forEach(layer => {
        if (!layer.visible) return;
        AppState.ctx.main.globalAlpha = layer.opacity / 100;
        // Здесь нужно применить режим наложения (сложно, опустим для краткости)
        AppState.ctx.main.drawImage(layer.canvas, layer.x, layer.y);
    });

    // Восстанавливаем настройки
    AppState.ctx.main.globalAlpha = 1;
}

// ===== ИСТОРИЯ =====
function saveToHistory() {
    // Сохраняем текущее состояние всех слоёв
    const state = {
        layers: AppState.layers.map(layer => {
            return {
                ...layer,
                canvas: layer.canvas.toDataURL(), // сериализуем canvas в dataURL
            };
        }),
        currentLayerId: AppState.currentLayer?.id,
    };
    // Обрезаем историю до текущего индекса
    AppState.history = AppState.history.slice(0, AppState.historyIndex + 1);
    AppState.history.push(state);
    AppState.historyIndex = AppState.history.length - 1;
}

function undo() {
    if (AppState.historyIndex > 0) {
        AppState.historyIndex--;
        restoreFromHistory();
    }
}

function redo() {
    if (AppState.historyIndex < AppState.history.length - 1) {
        AppState.historyIndex++;
        restoreFromHistory();
    }
}

function restoreFromHistory() {
    const state = AppState.history[AppState.historyIndex];
    // Восстанавливаем слои из dataURL
    AppState.layers = state.layers.map(layerData => {
        const img = new Image();
        img.src = layerData.canvas;
        const canvas = document.createElement('canvas');
        canvas.width = layerData.width;
        canvas.height = layerData.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return {
            ...layerData,
            canvas: canvas,
        };
    });
    AppState.currentLayer = AppState.layers.find(l => l.id === state.currentLayerId) || AppState.layers[0];
    updateLayersList();
    renderLayers();
}

// ===== ВЫДЕЛЕНИЕ, КОПИРОВАНИЕ, ВСТАВКА =====
function copySelection() {
    if (!AppState.selection || !AppState.currentLayer) return;
    const { x, y, w, h } = AppState.selection;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(AppState.currentLayer.canvas, x, y, w, h, 0, 0, w, h);
    AppState.clipboard = canvas;
}

function cutSelection() {
    if (!AppState.selection || !AppState.currentLayer) return;
    copySelection();
    // Закрашиваем выделение белым (или прозрачным)
    const ctx = AppState.currentLayer.canvas.getContext('2d');
    ctx.clearRect(AppState.selection.x, AppState.selection.y, AppState.selection.w, AppState.selection.h);
    renderLayers();
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: saveToHistory();
}

function paste() {
    if (!AppState.clipboard) return;
    // Создаём новый слой из буфера обмена
    const canvas = AppState.clipboard;
    const layer = {
        id: 'layer_paste_' + Date.now(),
        name: 'Вставленный слой',
        visible: true,
        locked: false,
        opacity: 100,
        fill: 100,
        blendMode: 'normal',
        x: 0,
        y: 0,
        width: canvas.width,
        height: canvas.height,
        canvas: canvas,
    };
    AppState.layers.push(layer);
    AppState.currentLayer = layer;
    updateLayersList();
    renderLayers();
    saveToHistory();
}

function deleteSelection() {
    if (!AppState.selection || !AppState.currentLayer) return;
    const ctx = AppState.currentLayer.canvas.getContext('2d');
    ctx.clearRect(AppState.selection.x, AppState.selection.y, AppState.selection.w, AppState.selection.h);
    renderLayers();
    saveToHistory();
}

// ===== ЦВЕТА =====
function openColorPicker(type) {
    const input = document.createElement('input');
    input.type = 'color';
    input.value = type === 'foreground' ? AppState.foregroundColor : AppState.backgroundColor;
    input.addEventListener('input', (e) => {
        if (type === 'foreground') {
            AppState.foregroundColor = e.target.value;
            document.getElementById('fg-color').style.backgroundColor = e.target.value;
        } else {
            AppState.backgroundColor = e.target.value;
            document.getElementById('bg-color').style.backgroundColor = e.target.value;
        }
    });
    input.click();
}

function swapColors() {
    [AppState.foregroundColor, AppState.backgroundColor] = [AppState.backgroundColor, AppState.foregroundColor];
    document.getElementById('fg-color').style.backgroundColor = AppState.foregroundColor;
    document.getElementById('bg-color').style.backgroundColor = AppState.backgroundColor;
}

function defaultColors() {
    AppState.foregroundColor = '#000000';
    AppState.backgroundColor = '#ffffff';
    document.getElementById('fg-color').style.backgroundColor = '#000000';
    document.getElementById('bg-color').style.backgroundColor = '#ffffff';
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
function updateCursorPosition(e) {
    const pos = getCanvasCoordinates(e);
    document.getElementById('status-position').textContent = X: ${Math.round(pos.x)}, Y: ${Math.round(pos.y)};
}

// ===== МОДАЛЬНЫЕ ОКНА =====
function openModal(id) {
    document.getElementById('modal-overlay').style.display = 'flex';
    document.getElementById(id).style.display = 'flex';
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    document.getElementById('modal-overlay').style.display = 'none';
}

function createNewDocument() {
    const width = parseInt(document.getElementById('doc-width').value);
    const height = parseInt(document.getElementById('doc-height').value);
    AppState.canvasWidth = width;
    AppState.canvasHeight = height;
    AppState.canvas.main.width = width;
    AppState.canvas.main.height = height;
    // Очищаем все слои и создаём новый
    AppState.layers = [];
    createNewLayer('Фоновый слой', true);
    closeModal();
}

function openFile() {
    document.getElementById('file-input').click();
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    handleFile(file);
}

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            // Создаём новый слой с изображением
            const layer = {
                id: 'layer_img_' + Date.now(),
                name: file.name,
                visible: true,
                locked: false,
                opacity: 100,
                fill: 100,
                blendMode: 'normal',
                x: 0,
                y: 0,
                width: img.width,
                height: img.height,
                canvas: document.createElement('canvas'),
            };
            layer.canvas.width = img.width;
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: layer.canvas.height = img.height;
            const ctx = layer.canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            AppState.layers.push(layer);
            AppState.currentLayer = layer;
            updateLayersList();
            renderLayers();
            saveToHistory();
            closeModal();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function exportFile() {
    if (!AppState.currentLayer) return;
    const format = document.getElementById('export-format').value;
    const quality = document.getElementById('export-quality').value / 100;
    const dataUrl = AppState.canvas.main.toDataURL(`image/${format}`, quality);
    const link = document.createElement('a');
    link.download = image.${format};
    link.href = dataUrl;
    link.click();
    closeModal();
}

function saveSettings() {
    AppState.settings.autoSave = document.getElementById('auto-save').checked;
    AppState.settings.autoSaveInterval = parseInt(document.getElementById('auto-save-interval').value);
    AppState.settings.historySteps = parseInt(document.getElementById('history-steps').value);
    const theme = document.getElementById('ui-theme').value;
    AppState.settings.theme = theme;
    document.body.className = theme === 'light' ? 'light-theme' : '';
    // Сохраняем в localStorage
    localStorage.setItem('editorSettings', JSON.stringify(AppState.settings));
    closeModal();
}

function loadSettings() {
    const saved = localStorage.getItem('editorSettings');
    if (saved) {
        AppState.settings = { ...AppState.settings, ...JSON.parse(saved) };
        document.getElementById('auto-save').checked = AppState.settings.autoSave;
        document.getElementById('auto-save-interval').value = AppState.settings.autoSaveInterval;
        document.getElementById('history-steps').value = AppState.settings.historySteps;
        document.getElementById('ui-theme').value = AppState.settings.theme;
        document.body.className = AppState.settings.theme === 'light' ? 'light-theme' : '';
    }
}

// ===== ВКЛЮЧЕНИЕ/ВЫКЛЮЧЕНИЕ ЭЛЕМЕНТОВ ИНТЕРФЕЙСА =====
function toggleSidebar(e) {
    const sidebar = e.target.closest('.sidebar');
    sidebar.classList.toggle('collapsed');
}

function switchTab(e) {
    const tabBtn = e.currentTarget;
    const tabId = tabBtn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    tabBtn.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    document.getElementById(tabId + '-panel').classList.add('active');
    AppState.activeTab = tabId;
}

function showMenu(e) {
    // Заглушка для меню
    console.log('Menu:', e.currentTarget.dataset.menu);
}

function toggleGrid() {
    AppState.gridVisible = !AppState.gridVisible;
    drawGuides();
}

function toggleRulers() {
    AppState.rulersVisible = !AppState.rulersVisible;
    document.querySelector('.ruler-horizontal').style.display = AppState.rulersVisible ? 'block' : 'none';
    document.querySelector('.ruler-vertical').style.display = AppState.rulersVisible ? 'block' : 'none';
}

function toggleGuides() {
    // Заглушка
}

function toggleSnapping() {
    AppState.snapping = !AppState.snapping;
}

function drawGuides() {
    const ctx = AppState.ctx.guides;
    ctx.clearRect(0, 0, AppState.canvasWidth, AppState.canvasHeight);
    if (AppState.gridVisible) {
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        const step = 50;
        for (let x = 0; x < AppState.canvasWidth; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, AppState.canvasHeight);
            ctx.stroke();
        }
        for (let y = 0; y < AppState.canvasHeight; y += step) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(AppState.canvasWidth, y);
            ctx.stroke();
        }
    }
}

// ===== ФИЛЬТРЫ (ЗАГОТОВКИ) =====
function initFilters() {
[16.03.2026 0:22] OtecDamen⚫️🦅ジ ꘜ: // Здесь можно загрузить предопределённые фильтры
    document.querySelectorAll('.filter-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = e.currentTarget.dataset.filter;
            applyFilter(filter);
        });
    });
}

function applyFilter(filterName) {
    if (!AppState.currentLayer) return;
    // Применяем фильтр к текущему слою (простейшие примеры)
    const ctx = AppState.currentLayer.canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, AppState.currentLayer.width, AppState.currentLayer.height);
    const data = imageData.data;

    switch (filterName) {
        case 'invert':
            for (let i = 0; i < data.length; i += 4) {
                data[i] = 255 - data[i];
                data[i+1] = 255 - data[i+1];
                data[i+2] = 255 - data[i+2];
            }
            break;
        case 'grayscale':
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i+1] + data[i+2]) / 3;
                data[i] = data[i+1] = data[i+2] = avg;
            }
            break;
        case 'sepia':
            for (let i = 0; i < data.length; i += 4) {
                let r = data[i];
                let g = data[i+1];
                let b = data[i+2];
                data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
                data[i+1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
                data[i+2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
            }
            break;
        // Остальные фильтры можно добавить позже
        default:
            console.log('Фильтр', filterName, 'не реализован');
            return;
    }

    ctx.putImageData(imageData, 0, 0);
    renderLayers();
    saveToHistory();
}

// ===== СОХРАНЕНИЕ ПРОЕКТА =====
function saveProject() {
    // Сохраняем как .json с данными слоёв (упрощённо)
    const project = {
        layers: AppState.layers.map(layer => ({
            name: layer.name,
            visible: layer.visible,
            x: layer.x,
            y: layer.y,
            width: layer.width,
            height: layer.height,
            data: layer.canvas.toDataURL(),
        })),
    };
    const dataStr = JSON.stringify(project);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'project.json';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
}

// ===== ОБНОВЛЕНИЕ ИНТЕРФЕЙСА =====
function updateUI() {
    // Обновление информации о документе
    document.getElementById('canvas-dimensions').textContent = Размер: ${AppState.canvasWidth} x ${AppState.canvasHeight};
    document.getElementById('status-size').textContent = Ш: ${AppState.canvasWidth}, В: ${AppState.canvasHeight};
    document.getElementById('info-width').textContent = AppState.canvasWidth;
    document.getElementById('info-height').textContent = AppState.canvasHeight;
}