import { View, Text, StyleSheet, Button, TextInput, FlatList, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import * as SQLite from 'expo-sqlite';
import { useEffect } from "react";

const db = SQLite.openDatabaseSync('filmes.db');
db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS filmes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    genero TEXT NOT NULL,
    ano TEXT NOT NULL
);
`);

function getFilmes() {
  return db.getAllSync('SELECT * FROM filmes')
};

function getFilmesById(id){
  const [filmes] = db.getAllSync('SELECT * FROM filmes WHERE id = ?', [id]);
  return filmes
};

function insertFilmes(nome, genero, ano) {
  db.runSync("INSERT INTO filmes (nome, genero, ano) VALUES (?,?,?)", [
    nome,
    genero,
    ano
  ]);
};

function updateFilmes(id, nome, genero, ano) {
  db.runSync('UPDATE filmes SET nome =?, genero =?, ano=? WHERE id =?',
    [nome, genero, ano, id]
  )
};

function deleteAllFilmes(){
  db.runSync("DELETE FROM filmes")
};

function deleteFilmes(id) {
  db.runSync("DELETE FROM filmes WHERE id =?", [id])
};

export default function Prova() {
const [nome, setNome] = useState("");
const [genero, setGenero] = useState("");
const [ano, setAno] = useState("");
const [editaId, setEditaId] = useState(null);
const[filmes, setFilmes] = useState([]);

function Salvar() {
    if (!nome.trim() || !genero.trim() || !ano.trim()) return;
    insertFilmes(nome.trim(), genero.trim(), ano.trim());
    setNome("");
    setGenero("");
    setAno("");
  }

   function carregarFilmes() {
    setFilmes(getFilmes());
  }

  function limparTudo() {
    deleteAllFilmes();
    setFilmes([]);
  }


  function excluirFilmes(id) {
    deleteFilmes(id);
    carregarFilmes();
  }

  function editarFilmes(id) {
    const filmeSelecionado = getFilmesById(id);
     if (!filmeSelecionado) {
    Alert.alert("Erro", "Filme não encontrado!");
    return;
  }
    setNome(filmeSelecionado.nome);
    setGenero(filmeSelecionado.genero);
    setAno(filmeSelecionado.ano);
    setEditaId(id);
  }

   function atualizarFilmes() {
    if (editaId === null){
      Alert.alert("Atenção", "Nenhum filme selecionado para atualizar.");
    return;
    }
    const novoNome = nome.trim();
    const novoGenero = genero.trim();
    const novoAno = ano.trim();
    if (!novoNome || !novoGenero || !novoAno) {
    Alert.alert("Erro", "Preencha todos os campos antes de atualizar!");
    return;
  }
    updateFilmes(editaId, novoNome, novoGenero, novoAno);
    setNome("");
    setGenero("");
    setAno("");
    setEditaId(null);
    carregarFilmes();
  }


  return (
    <SafeAreaView style={estilos.areaSegura}>
      <View>
        <Text style={estilos.textoPrincipal}>Olá Marcus!</Text>
        <Text style={estilos.subtexto}>Vamos cadastrar suas Contatos!</Text>
      </View>

       <View style={estilos.linhaEntrada}>
        <TextInput
          value={nome}
          onChangeText={setNome}
          placeholder="Nome do filme..."
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={genero}
          onChangeText={setGenero}
          placeholder="Genero do filme..."
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={ano}
          onChangeText={setAno}
          placeholder="Ano de lançamento do filme..."
          keyboardType="numeric"
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaBotoes}>
        <Button title="Salvar" onPress={Salvar} />
        <Button title="Atualizar" onPress={atualizarFilmes} />
      </View>
      <View style={estilos.linhaBotoes}>
        <Button title="Apagar todao o catálogo❌!" onPress={limparTudo} color="#F44336" />
        <Button title="Mostrar catálogo atual🎞️" onPress={carregarFilmes} color="#4CAF50" />
      </View>

         <FlatList
        data={filmes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={estilos.containerLista}>
            <Text style={estilos.subtexto}>
              -  | {item.nome} | {item.genero} | {item.ano}
            </Text>
            <Button title="X" color="#F44336" onPress={() => excluirFilmes(item.id)} />
            <Button title="E" onPress={() => editarFilmes(item.id)} />
          </View>)}
      />
      



    </SafeAreaView>


  )
};

const estilos = StyleSheet.create({

  areaSegura: {
    flex: 1
  },

  cabecalho: {
    paddingHorizontal: 26,
    paddingTop: 5,
  },

  textoPrincipal: {
    fontSize: 25,
    fontWeight: 'bold'
  },

  subtexto: {
    fontSize: 15,
  },

  corpo: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    padding: 20,
    marginTop: 30,

  },

  caixaTexto: {
    borderWidth: 1,
    padding: 10,
    marginTop: 10,
    borderColor: "#444141ff",
    color: "#000"
  },

  linhaEntrada: {
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8
  },

  campoTexto: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#020202ff",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44
  },

  containerBotao: {
    marginTop: 10,
    gap: 5,
    paddingHorizontal: 10,
  },

  botao: {
    marginHorizontal: 10,
  },

  containerLista: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 5
  },

  linhaBotoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
    gap: 10,
    flexWrap: "wrap",
  },

})