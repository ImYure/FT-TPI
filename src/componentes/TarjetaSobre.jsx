import "../estilos/sobresAdmin.css";
import "../estilos/TarjetaSobre.css";

const API_BASE = "http://localhost:3000";

function obtenerRutaImagen(imagen) {
    if (!imagen) return "";
    if (/^https?:\/\//i.test(imagen)) return imagen;
    if (imagen.startsWith("/imagenes/")) return `${API_BASE}${imagen}`;
    if (imagen.startsWith("imagenes/")) return `${API_BASE}/${imagen}`;
    return `${API_BASE}/imagenes/sobres/${imagen.replace(/^\/+/, "")}`;
}

export default function TarjetaSobre({
    nombre,
    descripcion,
    imagen,
    precio,
    cantidad,
    mostrarPrecio,
    onComprar,
    comprando
}) {
    const rutaImagen = obtenerRutaImagen(imagen);

    return (
        <div className="tarjeta-sobre">
            <div className="sobre-visual">
                {rutaImagen ? (
                    <img
                        className="tarjeta-sobre__imagen-real"
                        src={rutaImagen}
                        alt={nombre}
                        onError={e => { e.currentTarget.style.display = "none"; }}
                    />
                ) : (
                    <div className="sobre-paquete">
                        <div className="sobre-escudo-centro"></div>
                    </div>
                )}
            </div>

            <div className="tarjeta-sobre__info">
                <h3>{nombre}</h3>
                <p>{descripcion}</p>

                {mostrarPrecio && (
                    <button
                        type="button"
                        className="tarjeta-sobre__precio"
                        onClick={onComprar}
                        disabled={!onComprar || comprando}
                    >
                        <img src="/saldo.png" alt="Saldo" />
                        <span>{comprando ? "Comprando..." : precio}</span>
                    </button>
                )}

                {!mostrarPrecio && cantidad !== undefined && (
                    <p className="cantidad-inventario">Cantidad: {cantidad}</p>
                )}
            </div>
        </div>
    );
}
