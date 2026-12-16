
import { useState } from "react";
import "../../estilos/apertura.css";

export default function SobreAnimado({
    sobre,
    cartasObtenidas = [],
    onCerrar
}) {
    const [etapa, setEtapa] = useState("sobre");

    function obtenerRutaImagen(imagen, carpeta) {
        if (!imagen) return "";
        if (/^https?:\/\//i.test(imagen)) return imagen;
        if (imagen.startsWith("/imagenes/")) return `http://localhost:3000${imagen}`;
        if (imagen.startsWith("imagenes/")) return `http://localhost:3000/${imagen}`;
        return `http://localhost:3000/imagenes/${carpeta}/${imagen.replace(/^\/+/, "")}`;
    }

    function obtenerImagenSobre() {
        return obtenerRutaImagen(sobre?.imagen, "sobres");
    }

    function obtenerImagenCarta(imagen) {
        return obtenerRutaImagen(imagen, "cartas");
    }

    return (
        <div className="apertura-fondo">

            {etapa === "sobre" && (
                <div className="apertura-escena">

                    <div className="sobre-animado">

                        <div className="sobre-cuerpo">
                            {obtenerImagenSobre() ? (
                                <img
                                    src={obtenerImagenSobre()}
                                    alt={sobre.nombre}
                                    onError={e => { e.currentTarget.style.display = "none"; }}
                                />
                            ) : (
                                <div className="sobre-paquete">
                                    <div className="sobre-escudo-centro"></div>
                                </div>
                            )}
                        </div>

                        <div
                            className="sobre-costura"
                            onAnimationEnd={() => setEtapa("resultado")}
                        ></div>

                        <div className="sobre-brillo"></div>

                    </div>

                </div>
            )}

            {etapa === "resultado" && (
                <div className="resultado-apertura">

                    <h2>¡Sobre abierto!</h2>

                    <p>Estas son las cartas que obtuviste:</p>

                    {cartasObtenidas.length > 0 ? (

                        <div className="cartas-obtenidas">

                            {cartasObtenidas.map((carta, indice) => (
                                <div
                                    className="carta-obtenida"
                                    key={`${carta.id}-${indice}`}
                                >

                                    {obtenerImagenCarta(carta.imagen) && (
                                        <img
                                            src={obtenerImagenCarta(carta.imagen)}
                                            alt={carta.nombre}
                                            onError={e => { e.currentTarget.style.display = "none"; }}
                                        />
                                    )}

                                    <h3>{carta.nombre}</h3>

                                    <span>{carta.rareza}</span>

                                </div>
                            ))}

                        </div>

                    ) : (

                        <p>
                            Todavía no se recibieron las cartas de la apertura.
                        </p>

                    )}

                    <button
                        type="button"
                        className="tarjeta-producto__abrir"
                        onClick={onCerrar}
                    >
                        Continuar
                    </button>

                </div>
            )}

        </div>
    );
}
