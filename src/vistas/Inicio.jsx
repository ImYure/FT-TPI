import "../App.css";
import { Link } from "wouter";
import cartasInicio from "../assets/cartas.inicio.png";

function Inicio() {
  return (
    <main className="inicio">
      <section className="inicio-contenido">
        <div className="inicio-texto">
          <h1>
            Todas tus cartas y colecciones en un solo
            <span> lugar</span>
          </h1>

          <p>
            El mejor sitio web para tus peleas favoritas y colecciones de cartas.
          </p>


        </div>

        <div className="inicio-imagen">
          <img
            src={cartasInicio}
            alt="Cartas coleccionables del juego"
          />
        </div>
      </section>
    </main>
  );
}

export default Inicio;