// ===== CLASE TAREA =====
// Representa una tarea individual con sus propiedades
class Tarea {
    constructor(id, nombre, completa = false, fechaEntrega = '') {
        this.id = id;
        this.nombre = nombre;
        this.completa = completa;
        this.fechaEntrega = fechaEntrega;
        this.timestamp = new Date().toLocaleString('es-MX');
    }
}

// ===== CLASE PROYECTO =====
class Proyecto {
    constructor(id, nombre, estado = 'Planificación', descripcion = '', fechaEntrega = '') {
        this.id = id;
        this.nombre = nombre;
        this.estado = estado;
        this.descripcion = descripcion;
        this.fechaEntrega = fechaEntrega;
        this.timestamp = new Date().toLocaleString('es-MX');
    }
}

// ===== MOTOR PRINCIPAL DE LA APLICACIÓN =====
class NexusEngine {
    constructor() {
        // Cargar tareas y proyectos desde localStorage
        this.tareas = this.cargarTareas();
        this.proyectos = this.cargarProyectos();
        // Vista inicial
        this.vistaActual = 'dashboard';
        // Término de búsqueda
        this.terminoBusqueda = '';
        // Inicializar eventos
        this.inicializarEventos();
        // Mostrar la vista inicial
        this.renderizar();
    }

    // Cargar tareas guardadas en localStorage
    cargarTareas() {
        const datosGuardados = localStorage.getItem('nexus_tareas');
        if (datosGuardados) {
            const tareasCargadas = JSON.parse(datosGuardados);
            return tareasCargadas.map(t => new Tarea(t.id, t.nombre, t.completa, t.fechaEntrega || ''));
        }
        return [];
    }

    // Cargar proyectos guardados en localStorage
    cargarProyectos() {
        const datosGuardados = localStorage.getItem('nexus_proyectos');
        if (datosGuardados) {
            const proyectosCargados = JSON.parse(datosGuardados);
            return proyectosCargados.map(p => new Proyecto(p.id, p.nombre, p.estado, p.descripcion, p.fechaEntrega || ''));
        }
        return [];
    }

    // Guardar tareas en localStorage
    guardarTareas() {
        localStorage.setItem('nexus_tareas', JSON.stringify(this.tareas));
        this.renderizar();
    }

    // Guardar proyectos en localStorage
    guardarProyectos() {
        localStorage.setItem('nexus_proyectos', JSON.stringify(this.proyectos));
        this.renderizar();
    }

    // Configurar eventos de navegación
    inicializarEventos() {
        document.querySelectorAll('.nav-link').forEach(boton => {
            boton.onclick = () => {
                // Remover clase active de todos los botones
                document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));
                // Agregar clase active al botón clickeado
                boton.classList.add('active');
                // Cambiar la vista
                this.vistaActual = boton.dataset.view;
                this.renderizar();
            };
        });

        // Configurar búsqueda - CORREGIDO COMPLETAMENTE
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            // Búsqueda en tiempo real mientras escribes
            searchInput.addEventListener('input', (e) => {
                this.terminoBusqueda = e.target.value.toLowerCase().trim();
                // Actualizar la vista actual con la búsqueda
                this.renderizar();
            });

            // Búsqueda al presionar Enter
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.realizarBusqueda();
                } else if (e.key === 'Escape') {
                    // Limpiar búsqueda al presionar Escape
                    searchInput.value = '';
                    this.terminoBusqueda = '';
                    this.renderizar();
                }
            });
        }
    }

    // Nueva función para realizar búsqueda inteligente
    realizarBusqueda() {
        const termino = this.terminoBusqueda;
        if (!termino) return;

        // BÚSQUEDA POR PALABRAS CLAVE (navegación rápida)
        const palabrasClave = {
            'panel': 'dashboard',
            'control': 'dashboard',
            'inicio': 'dashboard',
            'dashboard': 'dashboard',
            'tarea': 'tasks',
            'tareas': 'tasks',
            'task': 'tasks',
            'mis tareas': 'tasks',
            'proyecto': 'projects',
            'proyectos': 'projects',
            'project': 'projects',
            'calendario': 'calendar',
            'calendar': 'calendar',
            'fecha': 'calendar',
            'fechas': 'calendar',
            'estadistica': 'analytics',
            'estadisticas': 'analytics',
            'analytics': 'analytics',
            'analisis': 'analytics',
            'config': 'settings',
            'configuracion': 'settings',
            'ajustes': 'settings',
            'settings': 'settings'
        };

        // Buscar coincidencia exacta de palabra clave
        for (const [palabra, vista] of Object.entries(palabrasClave)) {
            if (termino.includes(palabra)) {
                // Ir directamente a esa vista
                document.querySelector(`[data-view="${vista}"]`).click();
                return;
            }
        }

        // Si no es palabra clave, buscar en contenido
        // Buscar en tareas
        const tareasEncontradas = this.tareas.filter(t => 
            t.nombre.toLowerCase().includes(termino) ||
            (t.fechaEntrega && t.fechaEntrega.toLowerCase().includes(termino))
        );

        // Buscar en proyectos
        const proyectosEncontrados = this.proyectos.filter(p => 
            p.nombre.toLowerCase().includes(termino) ||
            p.estado.toLowerCase().includes(termino) ||
            (p.descripcion && p.descripcion.toLowerCase().includes(termino))
        );

        // Mostrar resultados en la vista más relevante
        if (tareasEncontradas.length > 0 && proyectosEncontrados.length === 0) {
            // Solo hay tareas, ir a vista de tareas
            document.querySelector('[data-view="tasks"]').click();
        } else if (proyectosEncontrados.length > 0 && tareasEncontradas.length === 0) {
            // Solo hay proyectos, ir a vista de proyectos
            document.querySelector('[data-view="projects"]').click();
        } else if (tareasEncontradas.length > 0 || proyectosEncontrados.length > 0) {
            // Hay ambos, mostrar vista de búsqueda general
            this.mostrarResultadosBusqueda(tareasEncontradas, proyectosEncontrados);
        } else {
            // No hay resultados
            this.mostrarSinResultados();
        }
    }

    // Mostrar resultados de búsqueda combinados
    mostrarResultadosBusqueda(tareas, proyectos) {
        const contenedor = document.getElementById('dynamic-content');
        const totalResultados = tareas.length + proyectos.length;

        // Desactivar todos los botones de navegación
        document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));

        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>🔍 Resultados de Búsqueda</h1>
                <p>Se encontraron <strong>${totalResultados}</strong> resultado${totalResultados !== 1 ? 's' : ''} para "<strong>${this.terminoBusqueda}</strong>"</p>
            </div>

            ${tareas.length > 0 ? `
                <div class="task-interface" style="margin-bottom: 2rem;">
                    <h3>📝 Tareas Encontradas (${tareas.length})</h3>
                    <div style="margin-top: 1.5rem;">
                        ${tareas.map(tarea => {
                            const esVencida = tarea.fechaEntrega && new Date(tarea.fechaEntrega) < new Date() && !tarea.completa;
                            let fechaTexto = '';
                            if (tarea.fechaEntrega) {
                                const fecha = new Date(tarea.fechaEntrega + 'T00:00:00');
                                fechaTexto = `📅 ${fecha.toLocaleDateString('es-MX', { 
                                    day: 'numeric', 
                                    month: 'long', 
                                    year: 'numeric' 
                                })}`;
                            }
                            
                            return `
                                <div class="task-item ${tarea.completa ? 'done' : ''}" style="margin-bottom: 1rem;">
                                    <span>
                                        ${tarea.nombre}
                                        ${fechaTexto ? `<br><strong style="color:${esVencida ? 'var(--danger)' : 'var(--primary)'}; font-size:0.95rem;">${fechaTexto}${esVencida ? ' ⚠️ VENCIDA' : ''}</strong>` : ''}
                                    </span>
                                    <div class="action-btns">
                                        <button 
                                            class="btn-ui b-check" 
                                            onclick="engine.marcarTarea(${tarea.id})"
                                            title="${tarea.completa ? 'Marcar como pendiente' : 'Marcar como completada'}"
                                        >
                                            ${tarea.completa ? '↩️' : '✓'}
                                        </button>
                                        <button 
                                            class="btn-ui b-edit" 
                                            onclick="engine.editarTarea(${tarea.id})"
                                            title="Editar tarea"
                                        >
                                            ✎
                                        </button>
                                        <button 
                                            class="btn-ui b-del" 
                                            onclick="engine.eliminarTarea(${tarea.id})"
                                            title="Eliminar tarea"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <button class="btn-add" onclick="document.querySelector('[data-view=tasks]').click()" style="margin-top: 1rem;">
                        📝 Ver Todas las Tareas
                    </button>
                </div>
            ` : ''}

            ${proyectos.length > 0 ? `
                <div class="task-interface">
                    <h3>📁 Proyectos Encontrados (${proyectos.length})</h3>
                    <div class="dash-grid" style="margin-top: 1.5rem;">
                        ${proyectos.map(proyecto => {
                            const estadoColores = {
                                'Planificación': 'var(--primary)',
                                'En Desarrollo': 'var(--warning)',
                                'En Revisión': 'var(--secondary)',
                                'Completado': 'var(--success)',
                                'Pausado': 'var(--danger)'
                            };
                            
                            return `
                                <div class="project-card">
                                    <h3>${proyecto.nombre}</h3>
                                    <p>Estado: <strong style="color:${estadoColores[proyecto.estado] || 'var(--primary)'}">${proyecto.estado}</strong></p>
                                    <p style="margin-top:1rem; color:var(--text-gray);">${proyecto.descripcion || 'Sin descripción'}</p>
                                    <div style="display:flex; gap:10px; margin-top:1.5rem;">
                                        <button 
                                            class="btn-ui b-edit" 
                                            onclick="engine.editarProyecto(${proyecto.id})"
                                            title="Editar proyecto"
                                            style="width:auto; padding:0 1rem;"
                                        >
                                            ✎ Editar
                                        </button>
                                        <button 
                                            class="btn-ui b-del" 
                                            onclick="engine.eliminarProyecto(${proyecto.id})"
                                            title="Eliminar proyecto"
                                            style="width:auto; padding:0 1rem;"
                                        >
                                            ✕ Eliminar
                                        </button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <button class="btn-add" onclick="document.querySelector('[data-view=projects]').click()" style="margin-top: 1rem;">
                        📁 Ver Todos los Proyectos
                    </button>
                </div>
            ` : ''}
        `;
    }

    // Mostrar mensaje cuando no hay resultados
    mostrarSinResultados() {
        const contenedor = document.getElementById('dynamic-content');
        
        // Desactivar todos los botones de navegación
        document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));

        contenedor.innerHTML = `
            <div class="task-interface" style="text-align: center;">
                <div style="padding: 4rem 2rem;">
                    <h2 style="font-size: 3rem; margin-bottom: 1rem;">🔍</h2>
                    <h3 style="margin-bottom: 1rem;">No se encontraron resultados</h3>
                    <p style="color: var(--text-gray); font-size: 1.2rem; margin-bottom: 2rem;">
                        No hay tareas ni proyectos que coincidan con "<strong>${this.terminoBusqueda}</strong>"
                    </p>
                    <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                        <button class="btn-add" onclick="document.querySelector('[data-view=tasks]').click()">
                            📝 Ver Todas las Tareas
                        </button>
                        <button class="btn-add" onclick="document.querySelector('[data-view=projects]').click()">
                            📁 Ver Todos los Proyectos
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ===== FUNCIONES CRUD TAREAS =====
    
    // Agregar nueva tarea
    agregarTarea() {
        const input = document.getElementById('taskInput');
        const fechaInput = document.getElementById('fechaEntrega');
        
        if (input && input.value.trim() !== '') {
            const nuevaTarea = new Tarea(
                Date.now(), 
                input.value.trim(),
                false,
                fechaInput ? fechaInput.value : ''
            );
            this.tareas.push(nuevaTarea);
            input.value = ''; // Limpiar el input
            if (fechaInput) fechaInput.value = ''; // Limpiar fecha
            this.guardarTareas();
        }
    }

    // Eliminar tarea
    eliminarTarea(id) {
        if (confirm('¿Estás seguro de eliminar esta tarea?')) {
            this.tareas = this.tareas.filter(t => t.id !== id);
            this.guardarTareas();
        }
    }

    // Marcar tarea como completada o pendiente
    marcarTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (tarea) {
            tarea.completa = !tarea.completa;
            this.guardarTareas();
        }
    }

    // Editar tarea (abre el modal)
    editarTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (!tarea) return;

        const modal = document.getElementById('modal-overlay');
        const input = document.getElementById('modal-input');
        const fechaInput = document.getElementById('modal-fecha');
        const title = document.getElementById('modal-title');
        
        // Mostrar el modal
        modal.classList.remove('modal-hidden');
        title.textContent = 'Editar Tarea';
        input.value = tarea.nombre;
        if (fechaInput) fechaInput.value = tarea.fechaEntrega || '';
        input.focus();

        // Configurar botón Guardar
        document.getElementById('modal-save').onclick = () => {
            if (input.value.trim() !== '') {
                tarea.nombre = input.value.trim();
                if (fechaInput) tarea.fechaEntrega = fechaInput.value;
                modal.classList.add('modal-hidden');
                this.guardarTareas();
            }
        };

        // Configurar botón Cancelar
        document.getElementById('modal-cancel').onclick = () => {
            modal.classList.add('modal-hidden');
        };

        // Permitir guardar con Enter
        input.onkeypress = (e) => {
            if (e.key === 'Enter') {
                document.getElementById('modal-save').click();
            }
        };
    }

    // ===== FUNCIONES CRUD PROYECTOS =====
    
    // Agregar nuevo proyecto
    agregarProyecto() {
        const modal = document.getElementById('modal-overlay');
        const input = document.getElementById('modal-input');
        const descripcionInput = document.getElementById('modal-descripcion');
        const estadoSelect = document.getElementById('modal-estado');
        const fechaInput = document.getElementById('modal-fecha');
        const title = document.getElementById('modal-title');
        
        // Mostrar el modal para agregar proyecto
        modal.classList.remove('modal-hidden');
        title.textContent = 'Nuevo Proyecto';
        input.value = '';
        input.placeholder = 'Nombre del proyecto...';
        if (descripcionInput) descripcionInput.value = '';
        if (estadoSelect) estadoSelect.value = 'Planificación';
        if (fechaInput) fechaInput.value = '';
        input.focus();

        // Configurar botón Guardar
        document.getElementById('modal-save').onclick = () => {
            if (input.value.trim() !== '') {
                const nuevoProyecto = new Proyecto(
                    Date.now(),
                    input.value.trim(),
                    estadoSelect ? estadoSelect.value : 'Planificación',
                    descripcionInput ? descripcionInput.value.trim() : '',
                    fechaInput ? fechaInput.value : ''
                );
                this.proyectos.push(nuevoProyecto);
                modal.classList.add('modal-hidden');
                this.guardarProyectos();
            }
        };

        // Configurar botón Cancelar
        document.getElementById('modal-cancel').onclick = () => {
            modal.classList.add('modal-hidden');
        };

        // Permitir guardar con Enter
        input.onkeypress = (e) => {
            if (e.key === 'Enter') {
                document.getElementById('modal-save').click();
            }
        };
    }

    // Eliminar proyecto
    eliminarProyecto(id) {
        if (confirm('¿Estás seguro de eliminar este proyecto?')) {
            this.proyectos = this.proyectos.filter(p => p.id !== id);
            this.guardarProyectos();
        }
    }

    // Editar proyecto
    editarProyecto(id) {
        const proyecto = this.proyectos.find(p => p.id === id);
        if (!proyecto) return;

        const modal = document.getElementById('modal-overlay');
        const input = document.getElementById('modal-input');
        const descripcionInput = document.getElementById('modal-descripcion');
        const estadoSelect = document.getElementById('modal-estado');
        const fechaInput = document.getElementById('modal-fecha');
        const title = document.getElementById('modal-title');
        
        // Mostrar el modal
        modal.classList.remove('modal-hidden');
        title.textContent = 'Editar Proyecto';
        input.value = proyecto.nombre;
        input.placeholder = 'Nombre del proyecto...';
        if (descripcionInput) descripcionInput.value = proyecto.descripcion;
        if (estadoSelect) estadoSelect.value = proyecto.estado;
        if (fechaInput) fechaInput.value = proyecto.fechaEntrega || '';
        input.focus();

        // Configurar botón Guardar
        document.getElementById('modal-save').onclick = () => {
            if (input.value.trim() !== '') {
                proyecto.nombre = input.value.trim();
                if (descripcionInput) proyecto.descripcion = descripcionInput.value.trim();
                if (estadoSelect) proyecto.estado = estadoSelect.value;
                if (fechaInput) proyecto.fechaEntrega = fechaInput.value;
                modal.classList.add('modal-hidden');
                this.guardarProyectos();
            }
        };

        // Configurar botón Cancelar
        document.getElementById('modal-cancel').onclick = () => {
            modal.classList.add('modal-hidden');
        };

        // Permitir guardar con Enter
        input.onkeypress = (e) => {
            if (e.key === 'Enter') {
                document.getElementById('modal-save').click();
            }
        };
    }

    // Contar tareas por fecha
    contarTareasPorFecha(fecha) {
        return this.tareas.filter(t => t.fechaEntrega === fecha).length;
    }

    // Contar proyectos por fecha
    contarProyectosPorFecha(fecha) {
        return this.proyectos.filter(p => p.fechaEntrega === fecha).length;
    }

    // Obtener items de una fecha específica
    obtenerItemsPorFecha(fecha) {
        const tareas = this.tareas.filter(t => t.fechaEntrega === fecha);
        const proyectos = this.proyectos.filter(p => p.fechaEntrega === fecha);
        return { tareas, proyectos };
    }

    // Filtrar tareas por búsqueda
    filtrarTareas() {
        if (!this.terminoBusqueda) {
            return this.tareas;
        }
        return this.tareas.filter(t => 
            t.nombre.toLowerCase().includes(this.terminoBusqueda) ||
            (t.fechaEntrega && t.fechaEntrega.toLowerCase().includes(this.terminoBusqueda))
        );
    }

    // Filtrar proyectos por búsqueda
    filtrarProyectos() {
        if (!this.terminoBusqueda) {
            return this.proyectos;
        }
        return this.proyectos.filter(p => 
            p.nombre.toLowerCase().includes(this.terminoBusqueda) ||
            p.estado.toLowerCase().includes(this.terminoBusqueda) ||
            (p.descripcion && p.descripcion.toLowerCase().includes(this.terminoBusqueda))
        );
    }

    // ===== RENDERIZADO DE VISTAS =====
    
    renderizar() {
        const contenedor = document.getElementById('dynamic-content');
        
        switch(this.vistaActual) {
            case 'dashboard':
                this.mostrarDashboard(contenedor);
                break;
            case 'tasks':
                this.mostrarTareas(contenedor);
                break;
            case 'calendar':
                this.mostrarCalendario(contenedor);
                break;
            case 'projects':
                this.mostrarProyectos(contenedor);
                break;
            case 'analytics':
                this.mostrarEstadisticas(contenedor);
                break;
            case 'settings':
                this.mostrarConfiguracion(contenedor);
                break;
        }
    }

    // Vista: Panel de Control
    mostrarDashboard(contenedor) {
        const total = this.tareas.length;
        const completadas = this.tareas.filter(t => t.completa).length;
        const pendientes = total - completadas;
        const porcentaje = total > 0 ? ((completadas / total) * 100).toFixed(1) : 0;

        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>📊 Panel de Control</h1>
                <p>Resumen general de tus tareas y productividad</p>
            </div>
            
            <div class="dash-grid">
                <div class="metric-card">
                    <span class="title">Total de Tareas</span>
                    <span class="val">${total}</span>
                    <span class="trend">Todas tus tareas</span>
                </div>
                
                <div class="metric-card">
                    <span class="title">Completadas</span>
                    <span class="val">${completadas}</span>
                    <span class="trend">✅ Bien hecho</span>
                </div>
                
                <div class="metric-card">
                    <span class="title">Pendientes</span>
                    <span class="val">${pendientes}</span>
                    <span class="trend" style="color:var(--warning)">⏳ Por hacer</span>
                </div>
                
                <div class="metric-card">
                    <span class="title">Progreso</span>
                    <span class="val">${porcentaje}%</span>
                    <span class="trend">🎯 Eficiencia</span>
                </div>
            </div>

            <div class="task-interface">
                <h3>🎯 Resumen de Actividad</h3>
                <p style="margin-bottom:20px; color:var(--text-gray); font-size:1.1rem;">
                    ${pendientes > 0 
                        ? `Tienes ${pendientes} tarea${pendientes > 1 ? 's' : ''} pendiente${pendientes > 1 ? 's' : ''}.` 
                        : '¡Excelente! No tienes tareas pendientes.'}
                </p>
                <button class="btn-add" onclick="document.querySelector('[data-view=tasks]').click()">
                    📝 Ir a Mis Tareas
                </button>
            </div>
        `;
    }

    // Vista: Gestor de Tareas con búsqueda funcionando
    mostrarTareas(contenedor) {
        contenedor.innerHTML = `
            <div class="task-interface">
                <h2>📝 Gestor de Tareas</h2>
                
                <div class="input-row">
                    <input 
                        type="text" 
                        id="taskInput" 
                        class="main-input" 
                        placeholder="Escribe una nueva tarea..."
                        style="flex: 2;"
                    >
                    <input 
                        type="date" 
                        id="fechaEntrega" 
                        class="main-input" 
                        style="flex: 1;"
                        title="Fecha de entrega"
                    >
                    <button class="btn-add" id="addBtn">➕ Agregar</button>
                </div>
                
                <div id="listItems"></div>
            </div>
        `;

        // Configurar el botón de agregar
        const btnAgregar = document.getElementById('addBtn');
        const input = document.getElementById('taskInput');
        const fechaInput = document.getElementById('fechaEntrega');
        
        btnAgregar.onclick = () => this.agregarTarea();
        
        // Permitir agregar con Enter
        input.onkeypress = (e) => {
            if (e.key === 'Enter') {
                this.agregarTarea();
            }
        };

        // Filtrar tareas según búsqueda
        const tareasFiltradas = this.filtrarTareas();

        // Mostrar lista de tareas
        const lista = document.getElementById('listItems');
        
        if (tareasFiltradas.length === 0) {
            const mensaje = this.terminoBusqueda 
                ? `No se encontraron tareas con "${this.terminoBusqueda}"`
                : 'No hay tareas todavía';
            
            lista.innerHTML = `
                <div style="text-align:center; padding:3rem; color:var(--text-gray);">
                    <h3 style="font-size:2rem; margin-bottom:1rem;">📋</h3>
                    <p style="font-size:1.2rem;">${mensaje}</p>
                    ${!this.terminoBusqueda ? '<p style="font-size:1rem;">Agrega tu primera tarea arriba</p>' : ''}
                </div>
            `;
            return;
        }

        // Mostrar cuántos resultados se encontraron
        if (this.terminoBusqueda) {
            const resultadosHTML = `
                <div style="background: rgba(99, 102, 241, 0.15); padding: 1rem; border-radius: 12px; margin-bottom: 1.5rem; border-left: 4px solid var(--primary);">
                    <p style="color: white; font-size: 1rem;">
                        🔍 Se encontraron <strong>${tareasFiltradas.length}</strong> tarea${tareasFiltradas.length !== 1 ? 's' : ''} con "${this.terminoBusqueda}"
                    </p>
                </div>
            `;
            lista.innerHTML = resultadosHTML;
        } else {
            lista.innerHTML = '';
        }

        tareasFiltradas.forEach(tarea => {
            const item = document.createElement('div');
            item.className = `task-item ${tarea.completa ? 'done' : ''}`;
            
            // Verificar si la tarea está vencida
            const esVencida = tarea.fechaEntrega && new Date(tarea.fechaEntrega) < new Date() && !tarea.completa;
            
            // Formatear fecha
            let fechaTexto = '';
            if (tarea.fechaEntrega) {
                const fecha = new Date(tarea.fechaEntrega + 'T00:00:00');
                fechaTexto = `📅 ${fecha.toLocaleDateString('es-MX', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                })}`;
            }
            
            item.innerHTML = `
                <span>
                    ${tarea.nombre}
                    ${fechaTexto ? `<br><strong style="color:${esVencida ? 'var(--danger)' : 'var(--primary)'}; font-size:0.95rem;">${fechaTexto}${esVencida ? ' ⚠️ VENCIDA' : ''}</strong>` : ''}
                    <br>
                    <small style="color:var(--text-gray);">
                        Creada: ${tarea.timestamp}
                    </small>
                </span>
                <div class="action-btns">
                    <button 
                        class="btn-ui b-check" 
                        onclick="engine.marcarTarea(${tarea.id})"
                        title="${tarea.completa ? 'Marcar como pendiente' : 'Marcar como completada'}"
                    >
                        ${tarea.completa ? '↩️' : '✓'}
                    </button>
                    <button 
                        class="btn-ui b-edit" 
                        onclick="engine.editarTarea(${tarea.id})"
                        title="Editar tarea"
                    >
                        ✎
                    </button>
                    <button 
                        class="btn-ui b-del" 
                        onclick="engine.eliminarTarea(${tarea.id})"
                        title="Eliminar tarea"
                    >
                        ✕
                    </button>
                </div>
            `;
            lista.appendChild(item);
        });
    }

    // Vista: Calendario
    mostrarCalendario(contenedor) {
        const hoy = new Date();
        const año = hoy.getFullYear();
        const mes = hoy.getMonth(); // 0-11
        const mesActual = hoy.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
        const diaActual = hoy.getDate();
        
        // Obtener primer y último día del mes
        const primerDia = new Date(año, mes, 1);
        const ultimoDia = new Date(año, mes + 1, 0);
        const diasEnMes = ultimoDia.getDate();
        const primerDiaSemana = primerDia.getDay(); // 0 = domingo
        
        // Construir celdas del calendario
        let celdasCalendario = '';
        
        // Celdas vacías antes del primer día
        for (let i = 0; i < primerDiaSemana; i++) {
            celdasCalendario += '<div class="cal-cell" style="opacity:0.3;"></div>';
        }
        
        // Celdas con los días del mes
        for (let dia = 1; dia <= diasEnMes; dia++) {
            const esHoy = dia === diaActual ? 'today' : '';
            
            // Formatear fecha para comparar (YYYY-MM-DD)
            const fechaStr = `${año}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
            const numTareas = this.contarTareasPorFecha(fechaStr);
            const numProyectos = this.contarProyectosPorFecha(fechaStr);
            const totalItems = numTareas + numProyectos;
            
            let indicadores = '';
            
            if (totalItems > 0) {
                indicadores = `
                    <div style="position:absolute; top:5px; right:5px; display:flex; gap:3px; flex-direction:column;">
                        ${numTareas > 0 ? `<div style="background:#10b981; color:white; border-radius:50%; width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-size:0.7rem; font-weight:700;" title="${numTareas} tarea(s)">${numTareas}</div>` : ''}
                        ${numProyectos > 0 ? `<div style="background:#f59e0b; color:white; border-radius:50%; width:20px; height:20px; display:flex; align-items:center; justify-content:center; font-size:0.7rem; font-weight:700;" title="${numProyectos} proyecto(s)">${numProyectos}</div>` : ''}
                    </div>
                `;
            }
            
            celdasCalendario += `
                <div class="cal-cell ${esHoy}" style="position:relative; cursor:pointer;" onclick="engine.mostrarDetallesDia('${fechaStr}')">
                    ${dia}
                    ${indicadores}
                </div>
            `;
        }
        
        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>📅 Calendario</h1>
                <p style="text-transform:capitalize;">${mesActual}</p>
            </div>

            <div style="display:flex; gap:2rem; margin-bottom:2rem; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <div style="width:20px; height:20px; background:#10b981; border-radius:50%;"></div>
                    <span>Tareas</span>
                </div>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <div style="width:20px; height:20px; background:#f59e0b; border-radius:50%;"></div>
                    <span>Proyectos</span>
                </div>
            </div>
            
            <div class="calendar-grid">
                ${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
                    .map(dia => `<div class="cal-day-name">${dia}</div>`)
                    .join('')}
                ${celdasCalendario}
            </div>
            
            <div class="task-interface" style="margin-top:2rem;">
                <h3>📋 Tareas y Proyectos con Fecha</h3>
                <div id="tareasConFecha" style="margin-top:1.5rem;">
                    ${this.mostrarItemsConFecha()}
                </div>
            </div>
        `;
    }

    // Mostrar detalles de un día específico
    mostrarDetallesDia(fecha) {
        const { tareas, proyectos } = this.obtenerItemsPorFecha(fecha);
        
        if (tareas.length === 0 && proyectos.length === 0) {
            return; // No mostrar nada si no hay items
        }

        const fechaObj = new Date(fecha + 'T00:00:00');
        const fechaTexto = fechaObj.toLocaleDateString('es-MX', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric',
            weekday: 'long'
        });

        const modal = document.getElementById('modal-overlay');
        const modalCard = modal.querySelector('.modal-card');
        
        modalCard.innerHTML = `
            <h3 style="font-size:1.8rem; margin-bottom:1.5rem; text-transform:capitalize;">📅 ${fechaTexto}</h3>
            
            ${tareas.length > 0 ? `
                <div style="margin-bottom:2rem;">
                    <h4 style="color:#10b981; margin-bottom:1rem; display:flex; align-items:center; gap:0.5rem;">
                        <div style="width:12px; height:12px; background:#10b981; border-radius:50%;"></div>
                        Tareas (${tareas.length})
                    </h4>
                    ${tareas.map(tarea => `
                        <div style="background:rgba(255,255,255,0.05); padding:1rem; border-radius:12px; margin-bottom:0.5rem; border-left:4px solid #10b981;">
                            <p style="font-weight:600; margin-bottom:0.5rem;">${tarea.nombre}</p>
                            <p style="color:var(--text-gray); font-size:0.9rem;">
                                Estado: ${tarea.completa ? '✅ Completada' : '⏳ Pendiente'}
                            </p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            ${proyectos.length > 0 ? `
                <div style="margin-bottom:2rem;">
                    <h4 style="color:#f59e0b; margin-bottom:1rem; display:flex; align-items:center; gap:0.5rem;">
                        <div style="width:12px; height:12px; background:#f59e0b; border-radius:50%;"></div>
                        Proyectos (${proyectos.length})
                    </h4>
                    ${proyectos.map(proyecto => `
                        <div style="background:rgba(255,255,255,0.05); padding:1rem; border-radius:12px; margin-bottom:0.5rem; border-left:4px solid #f59e0b;">
                            <p style="font-weight:600; margin-bottom:0.5rem;">${proyecto.nombre}</p>
                            <p style="color:var(--text-gray); font-size:0.9rem;">
                                Estado: ${proyecto.estado}
                            </p>
                            ${proyecto.descripcion ? `<p style="color:var(--text-gray); font-size:0.85rem; margin-top:0.5rem;">${proyecto.descripcion}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <div style="display:flex; justify-content:flex-end;">
                <button id="modal-close-details" class="btn-confirm">Cerrar</button>
            </div>
        `;

        modal.classList.remove('modal-hidden');

        // Configurar botón de cerrar
        document.getElementById('modal-close-details').onclick = () => {
            modal.classList.add('modal-hidden');
            // Restaurar contenido original del modal
            this.restaurarModalOriginal();
        };
    }

    // Restaurar el modal a su estado original
    restaurarModalOriginal() {
        const modal = document.getElementById('modal-overlay');
        const modalCard = modal.querySelector('.modal-card');
        
        modalCard.innerHTML = `
            <h3 id="modal-title">Editar</h3>
            <input type="text" id="modal-input" placeholder="Nombre...">
            <input type="date" id="modal-fecha" style="margin-top: 10px;">
            
            <select id="modal-estado" style="width: 100%; margin: 20px 0; padding: 18px 22px; border-radius: 14px; background: rgba(0,0,0,0.4); border: 2px solid var(--glass-border); color: white; font-size: 1.1rem; display:none;">
                <option value="Planificación">📋 Planificación</option>
                <option value="En Desarrollo">🚧 En Desarrollo</option>
                <option value="En Revisión">👀 En Revisión</option>
                <option value="Completado">✅ Completado</option>
                <option value="Pausado">⏸️ Pausado</option>
            </select>
            
            <textarea id="modal-descripcion" placeholder="Descripción del proyecto..." style="width: 100%; margin: 20px 0; padding: 18px 22px; border-radius: 14px; background: rgba(0,0,0,0.4); border: 2px solid var(--glass-border); color: white; font-size: 1rem; min-height: 100px; resize: vertical; font-family: inherit; display:none;"></textarea>
            
            <div class="modal-actions">
                <button id="modal-cancel" class="btn-cancel">Cancelar</button>
                <button id="modal-save" class="btn-confirm">Guardar</button>
            </div>
        `;
    }

    // Mostrar lista de tareas y proyectos con fecha
    mostrarItemsConFecha() {
        const tareasConFecha = this.tareas.filter(t => t.fechaEntrega);
        const proyectosConFecha = this.proyectos.filter(p => p.fechaEntrega);
        
        if (tareasConFecha.length === 0 && proyectosConFecha.length === 0) {
            return '<p style="color:var(--text-gray); text-align:center; padding:2rem;">No hay tareas ni proyectos con fecha asignada</p>';
        }
        
        let html = '';

        // Mostrar tareas
        if (tareasConFecha.length > 0) {
            // Ordenar por fecha
            tareasConFecha.sort((a, b) => new Date(a.fechaEntrega) - new Date(b.fechaEntrega));
            
            html += '<h4 style="color:#10b981; margin-bottom:1rem; display:flex; align-items:center; gap:0.5rem;"><div style="width:12px; height:12px; background:#10b981; border-radius:50%;"></div>Tareas</h4>';
            
            html += tareasConFecha.map(tarea => {
                const fecha = new Date(tarea.fechaEntrega + 'T00:00:00');
                const fechaTexto = fecha.toLocaleDateString('es-MX', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                });
                const esVencida = fecha < new Date() && !tarea.completa;
                
                return `
                    <div class="task-item ${tarea.completa ? 'done' : ''}" style="margin-bottom:1rem; border-left-color:#10b981;">
                        <span>
                            ${tarea.nombre}
                            <br>
                            <strong style="color:${esVencida ? 'var(--danger)' : '#10b981'}; font-size:0.9rem;">
                                📅 ${fechaTexto}${esVencida ? ' ⚠️ VENCIDA' : ''}
                            </strong>
                        </span>
                        <div class="action-btns">
                            <button 
                                class="btn-ui b-check" 
                                onclick="engine.marcarTarea(${tarea.id})"
                            >
                                ${tarea.completa ? '↩️' : '✓'}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Mostrar proyectos
        if (proyectosConFecha.length > 0) {
            // Ordenar por fecha
            proyectosConFecha.sort((a, b) => new Date(a.fechaEntrega) - new Date(b.fechaEntrega));
            
            html += '<h4 style="color:#f59e0b; margin:2rem 0 1rem 0; display:flex; align-items:center; gap:0.5rem;"><div style="width:12px; height:12px; background:#f59e0b; border-radius:50%;"></div>Proyectos</h4>';
            
            html += proyectosConFecha.map(proyecto => {
                const fecha = new Date(proyecto.fechaEntrega + 'T00:00:00');
                const fechaTexto = fecha.toLocaleDateString('es-MX', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                });
                const esVencido = fecha < new Date() && proyecto.estado !== 'Completado';
                
                return `
                    <div class="task-item" style="margin-bottom:1rem; border-left-color:#f59e0b;">
                        <span>
                            ${proyecto.nombre}
                            <br>
                            <strong style="color:#f59e0b; font-size:0.9rem;">
                                Estado: ${proyecto.estado}
                            </strong>
                            <br>
                            <strong style="color:${esVencido ? 'var(--danger)' : '#f59e0b'}; font-size:0.9rem;">
                                📅 ${fechaTexto}${esVencido ? ' ⚠️ VENCIDO' : ''}
                            </strong>
                        </span>
                        <div class="action-btns">
                            <button 
                                class="btn-ui b-edit" 
                                onclick="engine.editarProyecto(${proyecto.id})"
                            >
                                ✎
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        return html;
    }

    // Vista: Proyectos con búsqueda funcionando
    mostrarProyectos(contenedor) {
        const estadoColores = {
            'Planificación': 'var(--primary)',
            'En Desarrollo': 'var(--warning)',
            'En Revisión': 'var(--secondary)',
            'Completado': 'var(--success)',
            'Pausado': 'var(--danger)'
        };

        const proyectosFiltrados = this.filtrarProyectos();

        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>📁 Centro de Proyectos</h1>
                <p>Gestiona todos tus proyectos en un solo lugar</p>
            </div>
            
            <div style="margin-bottom:2rem;">
                <button class="btn-add" onclick="engine.agregarProyecto()">
                    ➕ Nuevo Proyecto
                </button>
            </div>
            
            ${this.terminoBusqueda && proyectosFiltrados.length > 0 ? `
                <div style="background: rgba(99, 102, 241, 0.15); padding: 1rem; border-radius: 12px; margin-bottom: 1.5rem; border-left: 4px solid var(--primary);">
                    <p style="color: white; font-size: 1rem;">
                        🔍 Se encontraron <strong>${proyectosFiltrados.length}</strong> proyecto${proyectosFiltrados.length !== 1 ? 's' : ''} con "${this.terminoBusqueda}"
                    </p>
                </div>
            ` : ''}
            
            <div class="dash-grid" id="proyectosGrid">
                ${proyectosFiltrados.length === 0 
                    ? `<div style="grid-column: 1/-1; text-align:center; padding:3rem; color:var(--text-gray);">
                        <h3 style="font-size:2rem; margin-bottom:1rem;">📁</h3>
                        <p style="font-size:1.2rem;">${this.terminoBusqueda ? `No se encontraron proyectos con "${this.terminoBusqueda}"` : 'No hay proyectos todavía'}</p>
                        ${!this.terminoBusqueda ? '<p style="font-size:1rem;">Crea tu primer proyecto arriba</p>' : ''}
                    </div>`
                    : proyectosFiltrados.map(proyecto => {
                        let fechaTexto = '';
                        let esVencido = false;
                        
                        if (proyecto.fechaEntrega) {
                            const fecha = new Date(proyecto.fechaEntrega + 'T00:00:00');
                            fechaTexto = fecha.toLocaleDateString('es-MX', { 
                                day: 'numeric', 
                                month: 'long', 
                                year: 'numeric' 
                            });
                            esVencido = fecha < new Date() && proyecto.estado !== 'Completado';
                        }
                        
                        return `
                        <div class="project-card">
                            <h3>${proyecto.nombre}</h3>
                            <p>Estado: <strong style="color:${estadoColores[proyecto.estado] || 'var(--primary)'}">${proyecto.estado}</strong></p>
                            ${proyecto.fechaEntrega ? `
                                <p style="margin-top:0.5rem;">
                                    <strong style="color:${esVencido ? 'var(--danger)' : 'var(--primary)'};">
                                        📅 ${fechaTexto}${esVencido ? ' ⚠️ VENCIDO' : ''}
                                    </strong>
                                </p>
                            ` : ''}
                            <p style="margin-top:1rem; color:var(--text-gray);">${proyecto.descripcion || 'Sin descripción'}</p>
                            <div style="display:flex; gap:10px; margin-top:1.5rem;">
                                <button 
                                    class="btn-ui b-edit" 
                                    onclick="engine.editarProyecto(${proyecto.id})"
                                    title="Editar proyecto"
                                    style="width:auto; padding:0 1rem;"
                                >
                                    ✎ Editar
                                </button>
                                <button 
                                    class="btn-ui b-del" 
                                    onclick="engine.eliminarProyecto(${proyecto.id})"
                                    title="Eliminar proyecto"
                                    style="width:auto; padding:0 1rem;"
                                >
                                    ✕ Eliminar
                                </button>
                            </div>
                        </div>
                    `;
                    }).join('')}
            </div>
        `;
    }

    // Vista: Estadísticas
    mostrarEstadisticas(contenedor) {
        const total = this.tareas.length;
        const completadas = this.tareas.filter(t => t.completa).length;
        const pendientes = total - completadas;

        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>📈 Estadísticas Avanzadas</h1>
                <p>Análisis detallado de tu productividad</p>
            </div>
            
            <div class="task-interface">
                <h3>📊 Resumen General</h3>
                <div style="margin-top:2rem; font-size:1.1rem; line-height:2;">
                    <p>✅ <strong>Tareas Completadas:</strong> ${completadas}</p>
                    <p>⏳ <strong>Tareas Pendientes:</strong> ${pendientes}</p>
                    <p>📝 <strong>Total de Tareas:</strong> ${total}</p>
                    <p>🎯 <strong>Tasa de Completitud:</strong> ${total > 0 ? ((completadas/total)*100).toFixed(1) : 0}%</p>
                    <p>📁 <strong>Proyectos Activos:</strong> ${this.proyectos.length}</p>
                </div>
            </div>
        `;
    }

    // Vista: Configuración
    mostrarConfiguracion(contenedor) {
        contenedor.innerHTML = `
            <div class="dash-header">
                <h1>⚙️ Configuración del Sistema</h1>
                <p>Administra las opciones de tu aplicación</p>
            </div>
            
            <div class="task-interface">
                <h3>🗑️ Gestión de Datos</h3>
                <p style="margin:1.5rem 0; color:var(--text-gray); font-size:1.1rem;">
                    Esta acción eliminará todas tus tareas y proyectos guardados. 
                    <br>Esta operación no se puede deshacer.
                </p>
                <button 
                    class="btn-add" 
                    style="background:var(--danger);" 
                    onclick="engine.resetearDatos()"
                >
                    🗑️ Resetear Base de Datos
                </button>
                
                <hr style="margin:3rem 0; border:none; border-top:1px solid var(--glass-border);">
                
                <h3>ℹ️ Información del Sistema</h3>
                <div style="margin-top:1.5rem; font-size:1rem; line-height:2; color:var(--text-gray);">
                    <p><strong>Versión:</strong> NexusTask Ultra v3.0</p>
                    <p><strong>Tareas Guardadas:</strong> ${this.tareas.length}</p>
                    <p><strong>Proyectos Guardados:</strong> ${this.proyectos.length}</p>
                    <p><strong>Última Actualización:</strong> ${new Date().toLocaleString('es-MX')}</p>
                </div>
            </div>
        `;
    }

    // Resetear todos los datos
    resetearDatos() {
        if (confirm('⚠️ ¿Estás seguro de eliminar TODAS tus tareas y proyectos? Esta acción no se puede deshacer.')) {
            if (confirm('🚨 Última confirmación: ¿Realmente quieres borrar todo?')) {
                localStorage.clear();
                this.tareas = [];
                this.proyectos = [];
                this.renderizar();
                alert('✅ Base de datos reseteada correctamente');
            }
        }
    }
}

// ===== INICIAR LA APLICACIÓN =====
const engine = new NexusEngine();

console.log('✅ NexusTask Ultra v3.0 iniciado correctamente');