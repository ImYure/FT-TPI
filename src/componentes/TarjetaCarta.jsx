
import "../estilos/TarjetaCarta.css";

const API_BASE = "http://localhost:3000";

function obtenerRutaImagen(imagen) {
    if (!imagen) return "";
    if (/^https?:\/\//i.test(imagen)) return imagen;
    if (imagen.startsWith("/imagenes/")) return `${API_BASE}${imagen}`;
    if (imagen.startsWith("imagenes/")) return `${API_BASE}/${imagen}`;
    return `${API_BASE}/imagenes/cartas/${imagen.replace(/^\/+/, "")}`;
}

export default function TarjetaCarta({
    carta,
    mostrarPrecio,
    onComprar,
    comprando
}) {
    return (
        <div className={`carta-item rareza-${carta.rareza}`}>
            <div className="carta-item__interior">

                <div className="carta-item__header">
                    <span className="carta-item__rareza">
                        ★ {carta.rareza}
                    </span>
                </div>

                <h3 className="carta-item__nombre">
                    {carta.nombre}
                </h3>

                <div className="carta-item__imagen">
                    {carta.imagen && (
                        <img
                            src={obtenerRutaImagen(carta.imagen)}
                            alt={carta.nombre}
                            onError={e => { e.currentTarget.style.display = "none"; }}
                        />
                    )}
                </div>

                <div className="carta-item__stats">
                    <div className="carta-stat">
                        <strong>{carta.vida}</strong>
                        <span>Vida</span>
                    </div>

                    <div className="carta-stat">
                        <strong>{carta.ataque}</strong>
                        <span>Ataque</span>
                    </div>

                    <div className="carta-stat">
                        <strong>{carta.defensa}</strong>
                        <span>Def</span>
                    </div>

                    <div className="carta-stat">
                        <strong>{carta.velocidad}</strong>
                        <span>Vel</span>
                    </div>
                </div>

                <div className="carta-item__habilidad">
                    <h4>{carta.habilidad || "Habilidad Especial"}</h4>
                    <p>{carta.descripcion}</p>
                </div>

                {mostrarPrecio && (
                    <button
                        type="button"
                        className="tarjeta-producto__precio"
                        onClick={onComprar}
                        disabled={!onComprar || comprando}
                    >
                        <div className="saldo-icono">
                            <img src="/saldo.png" alt="Saldo" />
                        </div>

                        <span className="tarjeta-producto__numero-precio">
                            {comprando ? "Comprando..." : carta.precio}
                        </span>
                    </button>
                )}

                {!mostrarPrecio && carta.cantidad !== undefined && (
                    <p className="cantidad-inventario">
                        Cantidad: {carta.cantidad}
                    </p>
                )}

            </div>
        </div>
    );
}
