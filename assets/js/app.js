/* 
======================================================
    Autor: Kevin del Jesus González Maas
    Archivo: app.js
    Fecha: 04/11/2025
    Descripción: Lógica principal del CRUD de usuarios.
    Controla las operaciones de agregar, editar, eliminar 
    y mostrar datos usando una API externa, además de manejar
    los eventos del modal y las alertas.
======================================================
*/

document.addEventListener("DOMContentLoaded", function() {

    // Referencias a elementos del DOM
    const tbody = document.querySelector("table tbody");
    const form = document.getElementById("registro-form");
    const btnSubmit = document.getElementById("btn-submit-form");
    const apiUrl = "https://fi.jcaguilar.dev/v1/escuela/persona";
    const modal = new bootstrap.Modal(document.getElementById('modalUsuario'));
    const modalTitle = document.getElementById('modalUsuarioLabel');
    const btnAbrirModal = document.getElementById('btn-abrir-modal');
    const alertContainer = document.getElementById("alert-container");

    // Variables para controlar el estado del formulario (agregar o editar)
    let modoEdicion = false;
    let filaSiendoEditada = null;

    // Muestra un toast (alerta flotante) personalizado con ícono y mensaje
    function mostrarToast(mensaje, tipo = "success") {
        const toastEl = document.createElement("div");
        toastEl.className = `alert-box alert-${tipo}`;
        toastEl.innerHTML = `
            <div class="alert-icon">
                <i class="bi ${tipo === "success" ? "bi-check-circle-fill text-success" : "bi-x-circle-fill text-danger"} me-2"></i>
            </div>
            <div class="alert-text">${mensaje}</div>`;
        alertContainer.appendChild(toastEl);

        // Se elimina automáticamente después de unos segundos
        setTimeout(() => {
            toastEl.style.animation = "fadeOutRight 0.4s ease forwards";
            setTimeout(() => toastEl.remove(), 400); 
        }, 3600); 
    }

    // Muestra o quita el spinner de carga en la tabla
    function mostrarCargandoTabla(mostrar) {
        if (mostrar) {
            const trCargando = document.createElement("tr");
            trCargando.id = "fila-cargando";
            const tdCargando = document.createElement("td");
            tdCargando.colSpan = 7;
            tdCargando.classList.add("text-center", "py-4");
            tdCargando.innerHTML = `
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            `;
            trCargando.appendChild(tdCargando);
            tbody.appendChild(trCargando);
        } else {
            const filaCargando = document.getElementById("fila-cargando");
            if (filaCargando) filaCargando.remove();
        }
    }

    // Carga inicial de usuarios desde la API
    mostrarCargandoTabla(true); 
    fetch(apiUrl)
        .then(r => r.ok ? r.json() : Promise.reject(r.statusText))
        .then(data => {
            mostrarCargandoTabla(false); 
            if (data.length === 0) {
                // Si no hay usuarios registrados
                const trVacio = document.createElement("tr");
                const tdVacio = document.createElement("td");
                tdVacio.colSpan = 7;
                tdVacio.classList.add("text-center", "text-muted");
                tdVacio.textContent = "No hay usuarios registrados.";
                trVacio.appendChild(tdVacio);
                tbody.appendChild(trVacio);
            } else {
                // Si hay datos, se agregan a la tabla
                data.forEach(persona => agregarFilaATabla(persona));
            }
        })
        .catch(() => {
            // En caso de error en la carga
            mostrarCargandoTabla(false); 
            const trError = document.createElement("tr");
            const tdError = document.createElement("td");
            tdError.colSpan = 7;
            tdError.classList.add("text-center", "text-danger");
            tdError.textContent = "No se pudieron cargar los datos";
            trError.appendChild(tdError);
            tbody.appendChild(trError);
        });

    // Crea dinámicamente una fila con los datos del usuario
    function agregarFilaATabla(persona) {
        const fila = document.createElement("tr");
        const idPersona = persona.id_persona || persona.id || persona._id || 'N/A'; 
        fila.dataset.id = idPersona;

        // Se crean las celdas para cada campo
        const tdId = document.createElement("td"); tdId.textContent = idPersona;
        const tdNombre = document.createElement("td"); tdNombre.textContent = persona.nombre || '';
        const tdApellido = document.createElement("td"); tdApellido.textContent = persona.apellido || '';
        const tdSexo = document.createElement("td"); tdSexo.textContent = persona.sexo || '';
        const tdFecha = document.createElement("td"); tdFecha.textContent = persona.fh_nac || '';
        const tdRol = document.createElement("td"); tdRol.textContent = persona.rol || 'No Definido';

        // Se agregan los botones de acción (editar y eliminar)
        const tdAcciones = document.createElement("td");
        tdAcciones.classList.add("text-center");

        const btnEditar = document.createElement("a");
        btnEditar.href = "#";
        btnEditar.classList.add("btn-icon", "btn-editar");
        btnEditar.title = "Editar";
        const iconEditar = document.createElement("i");
        iconEditar.classList.add("bi", "bi-pencil-square");
        btnEditar.appendChild(iconEditar);

        const btnEliminar = document.createElement("a");
        btnEliminar.href = "#";
        btnEliminar.classList.add("btn-icon", "btn-eliminar");
        btnEliminar.title = "Eliminar";
        const iconEliminar = document.createElement("i");
        iconEliminar.classList.add("bi", "bi-trash");
        btnEliminar.appendChild(iconEliminar);

        // Se ensamblan las celdas en la fila
        tdAcciones.appendChild(btnEditar);
        tdAcciones.appendChild(btnEliminar);
        fila.append(tdId, tdNombre, tdApellido, tdSexo, tdFecha, tdRol, tdAcciones);
        tbody.appendChild(fila);
    }

    // Restaura el formulario al estado inicial
    function resetearFormulario() {
        form.reset();
        modoEdicion = false;
        filaSiendoEditada = null;
        btnSubmit.textContent = "Agregar";
        btnSubmit.classList.remove("btn-success");
        btnSubmit.classList.add("btn-primary");
    }

    // Evento para abrir el modal al dar clic en el botón "Agregar Usuario"
    btnAbrirModal.addEventListener("click", () => {
        resetearFormulario();
        modalTitle.textContent = "Agregar Usuario";
        modal.show();
    });

    // Muestra un spinner dentro del botón mientras se procesa la petición
    function setBotonCargando(boton, cargando) {
        if (cargando) {
            boton.dataset.originalText = boton.innerHTML;
            boton.disabled = true;
            boton.innerHTML = `
                <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span class="ms-1">Guardando...</span>
            `;
        } else {
            boton.disabled = false;
            boton.innerHTML = boton.dataset.originalText || "Agregar";
        }
    }

    // Evento principal de envío del formulario (Agregar o Editar)
    form.addEventListener("submit", function(e) {
        e.preventDefault();

        // Validación HTML5 del formulario
        if (!form.checkValidity()) {
            form.reportValidity(); 
            return; 
        }

        // Se obtienen los valores del formulario
        const rolSelect = document.getElementById("id_rol");
        const rolTexto = rolSelect.options[rolSelect.selectedIndex].text;
        const rolId = parseInt(rolSelect.value, 10);
        const nombre = document.getElementById("A1").value;
        const apellido = document.getElementById("A2").value;
        const sexo = document.querySelector('input[name="sexo"]:checked').value;
        const fecha = document.getElementById("fecha").value;

        const datosParaAPI = { nombre, apellido, sexo, fh_nac: fecha, id_rol: rolId };

        setBotonCargando(btnSubmit, true); 

        // Si está en modo edición, se hace PATCH
        if (modoEdicion && filaSiendoEditada) {
            datosParaAPI.id_persona = parseInt(filaSiendoEditada.dataset.id, 10);
            fetch(apiUrl, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosParaAPI)
            })
            .then(r => r.ok ? r.json() : Promise.reject("Error al editar"))
            .then(() => {
                // Se actualizan los valores directamente en la tabla
                const celdas = filaSiendoEditada.querySelectorAll('td');
                celdas[1].textContent = nombre;
                celdas[2].textContent = apellido;
                celdas[3].textContent = sexo;
                celdas[4].textContent = fecha;
                celdas[5].textContent = rolTexto;
                mostrarToast("Usuario editado exitosamente", "success");
                resetearFormulario();
                modal.hide();
            })
            .catch(() => mostrarToast("No se pudo guardar la edición del usuario", "error"))
            .finally(() => setBotonCargando(btnSubmit, false));
            return;
        }

        // Si no está en modo edición, se agrega un nuevo usuario (POST)
        fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosParaAPI)
        })
        .then(r => r.ok ? r.json() : Promise.reject("Error al agregar"))
        .then(() => {
            // Se vuelve a consultar la API para obtener el nuevo usuario agregado
            return fetch(apiUrl)
                .then(r => r.ok ? r.json() : Promise.reject("Error al obtener usuarios"))
                .then(data => {
                    const nuevoUsuario = data.find(u =>
                        u.nombre === nombre &&
                        u.apellido === apellido &&
                        u.fh_nac === fecha
                    );
                    if (nuevoUsuario) agregarFilaATabla(nuevoUsuario);
                    mostrarToast("Usuario agregado exitosamente", "success");
                    resetearFormulario();
                    modal.hide();
                });
        })
        .catch(() => mostrarToast("No se pudo agregar el usuario", "error"))
        .finally(() => setBotonCargando(btnSubmit, false));
    });

    // Delegación de eventos para los botones de editar y eliminar
    tbody.addEventListener("click", function(e) {
        const btnEditar = e.target.closest('.btn-editar');
        const btnEliminar = e.target.closest('.btn-eliminar');

        // EDITAR 
        if (btnEditar) {
            e.preventDefault();
            const fila = btnEditar.closest('tr');
            filaSiendoEditada = fila;
            modoEdicion = true;
            modalTitle.textContent = "Modificar Usuario";
            btnSubmit.textContent = "Guardar Cambios";
            btnSubmit.classList.remove("btn-primary");
            btnSubmit.classList.add("btn-success");

            // Se cargan los valores actuales al formulario
            const celdas = fila.querySelectorAll('td');
            document.getElementById("A1").value = celdas[1].textContent.trim();
            document.getElementById("A2").value = celdas[2].textContent.trim();
            document.getElementById("fecha").value = celdas[4].textContent.trim();
            const sexoRadio = document.querySelector(`input[name="sexo"][value="${celdas[3].textContent.trim()}"]`);
            if (sexoRadio) sexoRadio.checked = true;

            // Se selecciona el rol correspondiente
            const rolSelect = document.getElementById("id_rol");
            for (let i = 0; i < rolSelect.options.length; i++) {
                if (rolSelect.options[i].text.trim() === celdas[5].textContent.trim()) {
                    rolSelect.value = rolSelect.options[i].value;
                    break;
                }
            }
            modal.show();
        }

        // ELIMINAR 
        if (btnEliminar) {
            e.preventDefault();
            const fila = btnEliminar.closest('tr');
            const id = parseInt(fila.dataset.id, 10);
            const celdas = fila.querySelectorAll("td");
            const rolTextoEnTabla = celdas[5].textContent.trim(); 
            const idRolParaEliminar = obtenerIdRolDesdeTexto(rolTextoEnTabla);

            const datosParaEliminar = {
                id_persona: id,
                nombre: celdas[1].textContent.trim(),
                apellido: celdas[2].textContent.trim(),
                sexo: celdas[3].textContent.trim(),
                fh_nac: celdas[4].textContent.trim(),
                id_rol: idRolParaEliminar 
            };

            // Se muestra confirmación antes de eliminar
            mostrarConfirmacionEliminacion((bsModal, btnConfirmar) => {
                btnConfirmar.disabled = true;
                btnConfirmar.innerHTML = `
                    <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    <span class="ms-1">Eliminando...</span>
                `;

                // Petición DELETE
                fetch(apiUrl, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datosParaEliminar)
                })
                .then(r => {
                    if (!r.ok) throw new Error();
                    return r.json().catch(() => ({}));
                })
                .then(() => {
                    fila.remove();
                    mostrarToast("Usuario eliminado correctamente", "success");
                    bsModal.hide(); 
                })
                .catch(() => {
                    mostrarToast("Error al eliminar usuario", "error");
                    btnConfirmar.disabled = false;
                    btnConfirmar.innerHTML = "Eliminar";
                    bsModal.hide(); 
                });
            });
        }
    });

    // Obtiene el id_rol a partir del texto del rol mostrado
    function obtenerIdRolDesdeTexto(rolTexto) {
        const rolSelect = document.getElementById("id_rol");
        for (let i = 0; i < rolSelect.options.length; i++) {
            if (rolSelect.options[i].text.trim() === rolTexto) {
                return parseInt(rolSelect.options[i].value, 10);
            }
        }
        return 0;
    }

    // Genera dinámicamente el modal de confirmación de eliminación
    function mostrarConfirmacionEliminacion(callback) {
        const modalEl = document.createElement("div");
        modalEl.classList.add("modal", "fade");

        const dialog = document.createElement("div");
        dialog.classList.add("modal-dialog", "modal-dialog-centered");

        const content = document.createElement("div");
        content.classList.add("modal-content", "rounded-4", "shadow-sm");

        const header = document.createElement("div");
        header.classList.add("modal-header", "bg-danger", "text-white", "rounded-top-4");

        const title = document.createElement("h5");
        title.classList.add("modal-title");
        title.textContent = "Confirmar Eliminación";

        const btnClose = document.createElement("button");
        btnClose.type = "button";
        btnClose.classList.add("btn-close", "btn-close-white");
        btnClose.setAttribute("data-bs-dismiss", "modal");

        header.append(title, btnClose);

        const body = document.createElement("div");
        body.classList.add("modal-body");
        const p = document.createElement("p");
        p.classList.add("mb-0");
        p.textContent = "¿Estás seguro de que deseas eliminar este usuario?";
        body.appendChild(p);

        const footer = document.createElement("div");
        footer.classList.add("modal-footer", "border-0");

        const btnCancelar = document.createElement("button");
        btnCancelar.type = "button";
        btnCancelar.classList.add("btn", "btn-secondary", "rounded-pill");
        btnCancelar.setAttribute("data-bs-dismiss", "modal");
        btnCancelar.textContent = "Cancelar";

        const btnConfirmar = document.createElement("button");
        btnConfirmar.type = "button";
        btnConfirmar.classList.add("btn", "btn-danger", "rounded-pill");
        btnConfirmar.textContent = "Eliminar";

        footer.append(btnCancelar, btnConfirmar);

        content.append(header, body, footer);
        dialog.appendChild(content);
        modalEl.appendChild(dialog);
        document.body.appendChild(modalEl);

        const bsModal = new bootstrap.Modal(modalEl);
        bsModal.show();

        // Al confirmar se ejecuta el callback con referencia al botón
        btnConfirmar.addEventListener("click", () => {
            callback(bsModal, btnConfirmar); 
        });

        // Al cerrar el modal, se elimina del DOM
        modalEl.addEventListener("hidden.bs.modal", () => modalEl.remove());
    }

});
