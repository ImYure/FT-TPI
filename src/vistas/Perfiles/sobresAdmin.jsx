
import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "wouter";
import Footer from "../../componentes/navegacion/Footer";
import "../../estilos/sobresAdmin.css";

const API_SOBRES = "http://localhost:3000/sobres";
const API_CARTAS = "http://localhost:3000/cartas";

export default function SobresAdmin({ integrado = false }) {

    const [editando, setEditando] = useState(false);
    const [sobreEditandoId, setSobreEditandoId] = useState(null);

    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [precio, setPrecio] = useState("");
    const [cantidad, setCantidad] = useState("");
    const [categoria, setCategoria] = useState("");
    const [imagen, setImagen] = useState(null);
    const [imagenActual, setImagenActual] = useState("");

    const [sobres, setSobres] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cartasDisponibles, setCartasDisponibles] = useState([]);
    const [cartasSeleccionadas, setCartasSeleccionadas] = useState([]);

    const [cargando, setCargando] = useState(true);

    const cartasFiltradas = cartasDisponibles.filter(
        carta => Number(carta.categoria_id) === Number(categoria)
    );

    // CONFIGURACIÓN DEL TOKEN
    function obtenerConfig() {

        const token = localStorage.getItem("token");

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    // OBTENER SOBRES
    async function cargarSobres() {

        try {

            const respuesta = await axios.get(
                API_SOBRES,
                obtenerConfig()
            );

            setSobres(respuesta.data.sobres || []);

        } catch (error) {

            console.error("Error al cargar sobres:", error);
            throw error;
        }
    }

    // OBTENER CARTAS DISPONIBLES
    async function cargarCartas() {

        try {

            const respuesta = await axios.get(
                API_CARTAS,
                obtenerConfig()
            );

            setCartasDisponibles(respuesta.data.cartas || []);

        } catch (error) {

            console.error("Error al cargar cartas:", error);
            throw error;
        }
    }

    // OBTENER CATEGORÍAS
    async function cargarCategorias() {

        try {

            const respuesta = await axios.get(
                `${API_CARTAS}/categorias`,
                obtenerConfig()
            );

            setCategorias(respuesta.data.categorias || []);

        } catch (error) {

            console.error("Error al cargar categorías:", error);
            throw error;
        }
    }

    // CARGAR DATOS AL ENTRAR
    useEffect(() => {

        async function cargarDatos() {

            try {

                await Promise.all([
                    cargarSobres(),
                    cargarCartas(),
                    cargarCategorias()
                ]);

            } catch (error) {

                console.error("Error al cargar los datos:", error);

            } finally {

                setCargando(false);
            }
        }

        cargarDatos();

    }, []);

    // LIMPIAR FORMULARIO
    function limpiarFormulario() {

        setNombre("");
        setDescripcion("");
        setPrecio("");
        setCantidad("");
        setCategoria("");
        setCartasSeleccionadas([]);
        setImagen(null);
        setImagenActual("");

        setEditando(false);
        setSobreEditandoId(null);
    }

    // SELECCIONAR O DESELECCIONAR UNA CARTA
    function cambiarSeleccionCarta(carta) {
        if (Number(carta.categoria_id) !== Number(categoria)) return;

        const existe = cartasSeleccionadas.some(
            seleccionada => Number(seleccionada.id) === Number(carta.id)
        );

        if (existe) {

            setCartasSeleccionadas(
                cartasSeleccionadas.filter(
                    seleccionada => Number(seleccionada.id) !== Number(carta.id)
                )
            );

        } else {

            setCartasSeleccionadas([
                ...cartasSeleccionadas,
                {
                    id: Number(carta.id)
                }
            ]);
        }
    }

    // CREAR O EDITAR SOBRE
    async function crearSobre(e) {

        e.preventDefault();

        if (
            !nombre.trim() ||
            !descripcion.trim() ||
            precio === "" ||
            cantidad === "" ||
            !categoria
        ) {

            alert("Completá todos los campos.");
            return;
        }

        if (
            !Number.isFinite(Number(precio)) ||
            Number(precio) < 0 ||
            !Number.isInteger(Number(cantidad)) ||
            Number(cantidad) < 1 ||
            Number(cantidad) > 30
        ) {

            alert("Ingresá un precio válido y una cantidad entre 1 y 30.");
            return;
        }

        // VALIDAR CARTAS
        if (cartasSeleccionadas.length === 0) {

            alert("Seleccioná al menos una carta para el sobre.");
            return;
        }

        const cartasValidas = cartasSeleccionadas.filter(seleccionada =>
            cartasFiltradas.some(carta => Number(carta.id) === Number(seleccionada.id))
        );
        if (cartasValidas.length === 0) {
            alert("Seleccioná al menos una carta de la categoría elegida.");
            return;
        }

        const datos = new FormData();
        datos.append("nombre", nombre.trim());
        datos.append("descripcion", descripcion.trim());
        datos.append("precio", precio);
        datos.append("cantidad_carta", cantidad);
        datos.append("categoria_id", categoria);
        datos.append("cartas", JSON.stringify(cartasValidas.map(carta => ({ id: Number(carta.id) }))));
        if (imagen) datos.append("imagen", imagen);

        try {
            const config = obtenerConfig();
            if (editando) {
                await axios.put(`${API_SOBRES}/${sobreEditandoId}`, datos, config);
                alert("Sobre actualizado correctamente.");
            } else {
                await axios.post(API_SOBRES, datos, config);
                alert("Sobre y cartas guardados correctamente.");
            }

            limpiarFormulario();
            await cargarSobres();

        } catch (error) {

            console.error("Error al guardar sobre:", error);

            alert(
                error.response?.data?.mensaje ||
                "No se pudo guardar el sobre."
            );
        }
    }

    // EDITAR SOBRE
    function editarSobre(sobre) {

        setNombre(sobre.nombre);
        setDescripcion(sobre.descripcion);
        setPrecio(sobre.precio);
        setCantidad(sobre.cantidad_carta);
        setCategoria(String(sobre.categoria_id));
        setImagen(null);
        setImagenActual(sobre.imagen || "");

        // RECUPERAR LAS CARTAS DEL SOBRE
        setCartasSeleccionadas(
            (sobre.cartas || []).map(carta => ({
                id: Number(carta.id)
            }))
        );

        setEditando(true);
        setSobreEditandoId(sobre.id);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // ELIMINAR SOBRE
    async function eliminarSobre(id) {

        const confirmar = window.confirm(
            "¿Estás seguro de que querés eliminar este sobre?"
        );

        if (!confirmar) return;

        try {

            await axios.delete(
                `${API_SOBRES}/${id}`,
                obtenerConfig()
            );

            alert("Sobre eliminado correctamente.");

            if (sobreEditandoId === id) {

                limpiarFormulario();
            }

            await cargarSobres();

        } catch (error) {

            console.error("Error al eliminar sobre:", error);

            alert(
                error.response?.data?.mensaje ||
                "No se pudo eliminar el sobre."
            );
        }
    }

    return (

        <div className="sobres-pagina">

            {!integrado && (

                <header className="sobres-header">

                    <div
                        className="sobres-logo-escudo"
                        title="Panel Admin"
                    ></div>

                    <h1>Admin</h1>

                </header>

            )}

            {!integrado && (

                <nav className="sobres-navbar">

                    <Link href="/perfilAdmin" className="nav-item">
                        <span>Cartas</span>
                    </Link>

                    <Link href="/sobresAdmin" className="nav-item activo">
                        <span>Sobres</span>
                    </Link>

                    <Link href="/perfilesAdmin" className="nav-item">
                        <span>Perfiles</span>
                    </Link>

                </nav>

            )}

            <main className="sobres-contenido">

                <div className="sobres-titulo-seccion">

                    <h2>Administrar sobres</h2>

                    <p>
                        Creá y administrá los sobres del juego.
                    </p>

                </div>

                <div className="sobres-columnas">

                    {/* FORMULARIO */}

                    <form
                        className="sobres-formulario"
                        onSubmit={crearSobre}
                    >

                        <div className="sobres-form-header">

                            <h3>
                                {editando ? "Editar sobre" : "Crear sobre"}
                            </h3>

                        </div>

                        <label htmlFor="nombre-sobre">
                            Nombre del sobre
                        </label>

                        <input
                            id="nombre-sobre"
                            type="text"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                        />

                        <label htmlFor="descripcion-sobre">
                            Descripción
                        </label>

                        <textarea
                            id="descripcion-sobre"
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                        />

                        <div className="sobres-fila-doble">

                            <div className="sobres-campo-grupo">

                                <label htmlFor="cantidad-sobre">
                                    Cantidad de cartas
                                </label>

                                <input
                                    id="cantidad-sobre"
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={cantidad}
                                    onChange={(e) => setCantidad(e.target.value)}
                                />

                            </div>

                            <div className="sobres-campo-grupo">

                                <label htmlFor="precio-sobre">
                                    Precio
                                </label>

                                <input
                                    id="precio-sobre"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={precio}
                                    onChange={(e) => setPrecio(e.target.value)}
                                />

                            </div>

                        </div>

                        <div className="sobres-fila-doble">

                            <div className="sobres-campo-grupo">

                                <label htmlFor="categoria-sobre">
                                    Categoría
                                </label>

                                <select
                                    id="categoria-sobre"
                                    value={categoria}
                                    onChange={(e) => {
                                        const nuevaCategoria = e.target.value;
                                        setCategoria(nuevaCategoria);
                                        setCartasSeleccionadas(seleccionadas =>
                                            seleccionadas.filter(seleccionada => {
                                                const carta = cartasDisponibles.find(item => Number(item.id) === Number(seleccionada.id));
                                                return carta && Number(carta.categoria_id) === Number(nuevaCategoria);
                                            })
                                        );
                                    }}
                                >

                                    <option value="">
                                        Seleccionar
                                    </option>

                                    {categorias.map(cat => (

                                        <option key={cat.id} value={cat.id}>
                                            {cat.nombre}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                        <div className="sobres-campo-grupo">
                            <label htmlFor="imagen-sobre">Imagen del sobre</label>
                            <input
                                id="imagen-sobre"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.gif,.jfif,.avif,image/*"
                                onChange={e => setImagen(e.target.files?.[0] || null)}
                            />
                            {imagen && <small>Imagen nueva: {imagen.name}</small>}
                            {!imagen && imagenActual && <small>Imagen actual: {imagenActual}</small>}
                        </div>

                        {/* SELECCIÓN DE CARTAS */}

                        <div className="sobres-seleccion-cartas">

                            <h3>
                                Cartas que contiene el sobre
                            </h3>

                            <p>
                                Seleccioná las cartas que podrán salir al abrirlo.
                            </p>

                            {cargando ? (

                                <p>Cargando cartas...</p>

                            ) : !categoria ? (
                                <p>Primero seleccioná una categoría.</p>
                            ) : cartasFiltradas.length === 0 ? (
                                <p>No hay cartas disponibles para esta categoría.</p>
                            ) : (
                                <div className="sobres-cartas-lista">
                                    {cartasFiltradas.map(carta => {

                                        const seleccionada =
                                            cartasSeleccionadas.some(
                                                item => Number(item.id) === Number(carta.id)
                                            );

                                        return (

                                            <div
                                                className="sobres-carta-opcion"
                                                key={carta.id}
                                            >

                                                <label>

                                                    <input
                                                        type="checkbox"
                                                        checked={seleccionada}
                                                        onChange={() =>
                                                            cambiarSeleccionCarta(carta)
                                                        }
                                                    />

                                                    <span>
                                                        {carta.nombre}
                                                    </span>

                                                </label>

                                            </div>

                                        );

                                    })}

                                </div>

                            )}

                            <p>
                                Cartas seleccionadas: {cartasSeleccionadas.length}
                            </p>

                        </div>

                        <div className="sobres-formulario-acciones">

                            <button
                                type="button"
                                className="sobre-cancelar"
                                onClick={limpiarFormulario}
                            >
                                Limpiar
                            </button>

                            <button
                                type="submit"
                                className="sobre-btn-guardar"
                            >
                                {editando ? "Guardar cambios" : "Crear sobre"}
                            </button>

                        </div>

                    </form>

                    {/* LISTADO */}

                    <section className="sobres-listado">

                        <h3>Sobres creados</h3>

                        {cargando ? (

                            <p>Cargando sobres...</p>

                        ) : sobres.length === 0 ? (

                            <p className="sobres-vacio">
                                Todavía no hay sobres creados.
                            </p>

                        ) : (

                            <div className="sobres-lista">

                                {sobres.map(sobre => (

                                    <article
                                        className="sobre-item"
                                        key={sobre.id}
                                    >

                                        <div className="sobre-visual">
                                            {sobre.imagen ? (
                                                <img
                                                    className="sobre-admin-imagen"
                                                    src={sobre.imagen.startsWith("http") ? sobre.imagen : sobre.imagen.startsWith("/") ? `http://localhost:3000${sobre.imagen}` : `http://localhost:3000/imagenes/sobres/${sobre.imagen}`}
                                                    alt={sobre.nombre}
                                                />
                                            ) : (
                                                <div className="sobre-paquete">
                                                    <div className="sobre-escudo-centro"></div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="sobre-info">

                                            <strong className="sobre-titulo-card">
                                                {sobre.nombre}
                                            </strong>

                                            <span className="sobre-desc-card">
                                                {sobre.descripcion}
                                            </span>

                                            <span className="sobre-meta-card">
                                                {sobre.cantidad_carta} cartas · {sobre.precio} monedas
                                            </span>

                                            <span className="sobre-incluye-card">
                                                {sobre.categoria}
                                            </span>

                                            <div className="sobre-acciones">

                                                <button
                                                    type="button"
                                                    onClick={() => editarSobre(sobre)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => eliminarSobre(sobre.id)}
                                                >
                                                    Eliminar
                                                </button>

                                            </div>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                </div>

            </main>

            {!integrado && <Footer />}

        </div>
    );
}
