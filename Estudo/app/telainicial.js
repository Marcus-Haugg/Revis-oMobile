import { View, Text, StyleSheet, Button, TextInput, FlatList, Alert } from "react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import * as SQLite from 'expo-sqlite';
import { useEffect } from "react";

const db = SQLite.openDatabaseSync('contatodos.db');
db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS contatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    telefone  TEXT NOT NULL,
    operadora  TEXT NOT NULL,
    regiao TEXT NOT NULL
);
`);
// Pega toda a tabela criada 
function getContatos() {
  return db.getAllSync('SELECT * FROM contatos')
};

// Pega a tabela criada e retorna somente o id
function getContatosById(id) {
  const [contatos] = db.getAllSync('SELECT * FROM contatos WHERE id = ?', [id]);
  return contatos;
};

// Inserts que vão para a tabela criada
function insertContatos(nome, telefone, operadora, regiao) {
  db.runSync("INSERT INTO contatos (nome, telefone, operadora, regiao) VALUES (?,?,?,?)", [
    nome,
    telefone,
    operadora,
    regiao
  ]);
};

// Atualiza a tabela 
function updateContatos(id, nome, telefone, operadora, regiao) {
  db.runSync('UPDATE contatos SET nome =?, telefone =?, operadora =?, regiao =? WHERE id =?',
    [nome, telefone, operadora, regiao, id]
  )
};

// Drop na tabela 
function deleteAllContatos() {
  db.runSync("DELETE FROM contatos")
};

// Deleta campo especifico pelo id 
function deleteContatos(id) {
  db.runSync("DELETE FROM contatos WHERE id =?", [id])
};


export default function Estudos() {
  // DEclaração de variaveis com hooks 
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [operadora, setOperadora] = useState("");
  const [regiao, setRegiao] = useState("");
  const [contatos, setContatos] = useState([]);
  const [editaId, setEditaId] = useState(null);

  function Salvar() {
    if (!nome.trim() || !telefone.trim() || !operadora.trim() || !regiao.trim()) return;
    insertContatos(nome.trim(), telefone.trim(), operadora.trim(), regiao.trim());
    setNome("");
    setOperadora("");
    setTelefone("");
    setRegiao("");
  }

  function carregarContatos() {
    setContatos(getContatos());
  }

  function limparTudo() {
    deleteAllContatos();
    setContatos([]);
  }

  function excluirContatos(id) {
    deleteContatos(id);
    carregarContatos();
  }

  function editarContatos(id) {
    const contatoSelecionado = getContatosById(id);
     if (!contatoSelecionado) {
    Alert.alert("Erro", "Contato não encontrado!");
    return;
  }
    setNome(contatoSelecionado.nome);
    setTelefone(contatoSelecionado.telefone);
    setOperadora(contatoSelecionado.operadora);
    setRegiao(contatoSelecionado.regiao);
    setEditaId(id);
  }

  function atualizarContatos() {
    if (editaId === null){
      Alert.alert("Atenção", "Nenhum contato selecionado para atualizar.");
    return;
    }
    const novoNome = nome.trim();
    const novoTelefone = telefone.trim();
    const novaOperadora = operadora.trim();
    const novaRegiao = regiao.trim();
    if (!novoNome || !novoTelefone || !novaOperadora || !novaRegiao) {
    Alert.alert("Erro", "Preencha todos os campos antes de atualizar!");
    return;
  }
    updateContatos(editaId, novoNome, novoTelefone, novaOperadora, novaRegiao);
    setNome("");
    setTelefone("");
    setOperadora("");
    setRegiao("");
    setEditaId(null);
    carregarContatos();
  }

  useEffect(() => { carregarContatos(); }, [])

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <View>
        <Text style={estilos.textoPrincipal}>Olá Marcus!</Text>
        <Text style={estilos.subtexto}>Vamos cadastrar suas Contatos!</Text>
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={regiao}
          onChangeText={setRegiao}
          keyboardType="numeric"
          placeholder="DDD..."
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={nome}
          onChangeText={setNome}
          placeholder="Nome do contato..."
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={telefone}
          onChangeText={setTelefone}
          placeholder="Número de telefone..."
          keyboardType="numeric"
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaEntrada}>
        <TextInput
          value={operadora}
          onChangeText={setOperadora}
          placeholder="Operadora..."
          placeholderTextColor="#999"
          style={estilos.campoTexto} />
      </View>

      <View style={estilos.linhaBotoes}>
        <Button title="Salvar" onPress={Salvar} />
        <Button title="Atualizar" onPress={atualizarContatos} />
      </View>
      <View style={estilos.linhaBotoes}>
        <Button title="Apagar todas os contatos!" onPress={limparTudo} color="#F44336" />
        <Button title="Mostra contatos cadastradas" onPress={carregarContatos} color="#4CAF50" />
      </View>

      <FlatList
        data={contatos}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={estilos.containerLista}>
            <Text style={estilos.subtexto}>
              -  | {item.nome} | {item.telefone} | {item.operadora} | {item.regiao}
            </Text>
            <Button title="X" color="#F44336" onPress={() => excluirContatos(item.id)} />
            <Button title="E" onPress={() => editarContatos(item.id)} />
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