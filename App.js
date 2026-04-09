import React, { Component } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@biscoito_ultimo_horario";
const SEIS_HORAS_MS = 6 * 60 * 60 * 1000;

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      textoFrase: "",
      img: require("./src/biscoito.png"),
      botaoDesabilitado: false,
      tempoRestante: "",
    };

    this.quebraBiscoito = this.quebraBiscoito.bind(this);
    this.verificarTempo = this.verificarTempo.bind(this);
    this.atualizarContador = this.atualizarContador.bind(this);

    this.frases = [
      "Siga os bons e aprenda com eles.",
      "O bom-senso vale mais do que muito conhecimento.",
      "O riso é a menor distância entre duas pessoas.",
      "Deixe de lado as preocupações e seja feliz.",
      "Realize o óbvio, pense no improvável e conquiste o impossível.",
      "Acredite em milagres, mas não dependa deles.",
      "A maior barreira para o sucesso é o medo do fracasso.",
      "Quem planta ventos colhe tempestades.",
      "A persistência é o caminho do êxito.",
      "Grandes realizações são possíveis quando se dá importância aos pequenos começos.",
      "O sucesso nasce do querer, da determinação e persistência.",
      "Você é mais corajoso do que acredita e mais forte do que parece.",
      "A vida é 10% o que acontece com você e 90% como você reage a isso.",
      "Não espere por uma crise para descobrir o que é importante em sua vida.",
      "A gratidão transforma o que temos em suficiente.",
      "Cada dia é uma nova oportunidade de mudar sua vida.",
      "O único lugar onde o sucesso vem antes do trabalho é no dicionário.",
      "Seja a mudança que você quer ver no mundo.",
    ];
  }

  componentDidMount() {
    this.verificarTempo();
  }

  componentWillUnmount() {
    if (this.intervalo) {
      clearInterval(this.intervalo);
    }
  }

  async verificarTempo() {
    try {
      const ultimoHorario = await AsyncStorage.getItem(STORAGE_KEY);

      if (ultimoHorario !== null) {
        const agora = new Date().getTime();
        const diferenca = agora - parseInt(ultimoHorario);

        if (diferenca < SEIS_HORAS_MS) {
          this.setState({
            botaoDesabilitado: true,
            img: require("./src/biscoitoAberto.png"),
          });
          this.iniciarContador(parseInt(ultimoHorario));
        } else {
          this.setState({ botaoDesabilitado: false, tempoRestante: "" });
        }
      }
    } catch (e) {
      console.error("Erro ao ler horário:", e);
    }
  }

  iniciarContador(ultimoHorario) {
    if (this.intervalo) clearInterval(this.intervalo);

    this.atualizarContador(ultimoHorario);

    this.intervalo = setInterval(() => {
      const agora = new Date().getTime();
      const diferenca = agora - ultimoHorario;

      if (diferenca >= SEIS_HORAS_MS) {
        clearInterval(this.intervalo);
        this.setState({
          botaoDesabilitado: false,
          tempoRestante: "",
          textoFrase: "",
          img: require("./src/biscoito.png"),
        });
      } else {
        this.atualizarContador(ultimoHorario);
      }
    }, 1000);
  }

  atualizarContador(ultimoHorario) {
    const agora = new Date().getTime();
    const diferenca = agora - ultimoHorario;
    const restante = SEIS_HORAS_MS - diferenca;

    const horas = Math.floor(restante / (1000 * 60 * 60));
    const minutos = Math.floor((restante % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((restante % (1000 * 60)) / 1000);

    const tempoFormatado = `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;

    this.setState({ tempoRestante: tempoFormatado });
  }

  async quebraBiscoito() {
    if (this.state.botaoDesabilitado) return;

    const agora = new Date().getTime();

    try {
      await AsyncStorage.setItem(STORAGE_KEY, agora.toString());
    } catch (e) {
      console.error("Erro ao salvar horário:", e);
    }

    const numeroAleatorio = Math.floor(Math.random() * this.frases.length);

    this.setState({
      textoFrase: '"' + this.frases[numeroAleatorio] + '"',
      img: require("./src/biscoitoAberto.png"),
      botaoDesabilitado: true,
    });

    this.iniciarContador(agora);
  }

  render() {
    const { textoFrase, img, botaoDesabilitado, tempoRestante } = this.state;

    return (
      <View style={styles.container}>
        <Image source={img} style={styles.img} />

        <Text style={styles.textoFrase}>{textoFrase}</Text>

        {botaoDesabilitado && tempoRestante !== "" && (
          <View style={styles.areaContador}>
            <Text style={styles.textoContadorLabel}>
              Próximo biscoito disponível em:
            </Text>
            <Text style={styles.textoContador}>{tempoRestante}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.botao, botaoDesabilitado && styles.botaoDesabilitado]}
          onPress={this.quebraBiscoito}
          disabled={botaoDesabilitado}
        >
          <View style={styles.btnArea}>
            <Text
              style={[
                styles.btnTexto,
                botaoDesabilitado && styles.btnTextoDesabilitado,
              ]}
            >
              {botaoDesabilitado ? "Biscoito Quebrado" : "Quebrar Biscoito"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  img: {
    width: 250,
    height: 250,
  },
  textoFrase: {
    fontSize: 20,
    color: "#dd7b22",
    margin: 30,
    fontStyle: "italic",
    textAlign: "center",
  },
  areaContador: {
    alignItems: "center",
    marginBottom: 20,
    padding: 12,
    backgroundColor: "#fff4e6",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dd7b22",
    width: 260,
  },
  textoContadorLabel: {
    fontSize: 13,
    color: "#9e5710",
    marginBottom: 4,
    textAlign: "center",
  },
  textoContador: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#dd7b22",
    letterSpacing: 2,
    fontVariant: ["tabular-nums"],
  },
  botao: {
    width: 230,
    height: 50,
    borderWidth: 2,
    borderColor: "#dd7b22",
    borderRadius: 25,
  },
  botaoDesabilitado: {
    borderColor: "#ccc",
    backgroundColor: "#f5f5f5",
  },
  btnArea: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTexto: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#dd7b22",
  },
  btnTextoDesabilitado: {
    color: "#aaa",
  },
});

export default App;
