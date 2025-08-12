import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  SafeAreaView,
  ImageBackground
} from 'react-native';

export default function App() {
  const apiUrl = 'https://api-mural.onrender.com/recados';
  const [recadosApi, setRecadosApi] = useState([]);
  const [recadosLocais, setRecadosLocais] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [autor, setAutor] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function carregarRecados() {
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      const data = await response.json();
      setRecadosApi(data);
    } catch (error) {
      console.log('Erro API, usando recados locais');
    }
  }

  function exibirTodos() {
    return [...recadosApi, ...recadosLocais];
  }

  function ordenarPorAutor() {
    const todos = [...exibirTodos()].sort((a, b) =>
      a.autor.localeCompare(b.autor, 'pt-BR')
    );
    setRecadosApi(todos);
  }

  async function adicionarRecado() {
    if (!autor.trim() || !mensagem.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos!');
      return;
    }

    const novo = {
      autor,
      mensagem,
      data_criacao: new Date().toISOString()
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novo)
      });

      if (!response.ok) throw new Error('Falha ao enviar para API');
      await carregarRecados();
    } catch (error) {
      setRecadosLocais(prev => [...prev, novo]);
    }

    setAutor('');
    setMensagem('');
    setModalVisivel(false);
  }

  useEffect(() => {
    carregarRecados();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.autor}>{item.autor}</Text>
        <Text style={styles.data}>
          {new Date(item.data_criacao).toLocaleString('pt-BR')}
        </Text>
      </View>
      <Text style={styles.mensagem}>{item.mensagem}</Text>
    </View>
  );

  return (
    <ImageBackground
      source={{
        uri: 'https://i.pinimg.com/1200x/12/6b/33/126b33cc3ba70e36218573d20e9e5280.jpg'
      }}
      style={styles.fundo}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Mural de Recados</Text>
        </View>

        <TouchableOpacity style={styles.btnOrdenar} onPress={ordenarPorAutor}>
          <Text style={styles.btnTexto}>Ordenar por Autor</Text>
        </TouchableOpacity>

        <FlatList
          data={exibirTodos()}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 10 }}
        />

        <TouchableOpacity
          style={styles.btnAdicionar}
          onPress={() => setModalVisivel(true)}
        >
          <Text style={{ color: 'white', fontSize: 28 }}>+</Text>
        </TouchableOpacity>

        <Modal
          visible={modalVisivel}
          animationType="slide"
          transparent={true}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalConteudo}>
              <Text style={styles.modalTitulo}>Adicionar Novo Recado</Text>

              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                value={autor}
                onChangeText={setAutor}
              />
              <TextInput
                style={[styles.input, { height: 100 }]}
                placeholder="Escreva seu recado..."
                value={mensagem}
                onChangeText={setMensagem}
                multiline
              />

              <TouchableOpacity style={styles.btnEnviar} onPress={adicionarRecado}>
                <Text style={styles.btnTexto}>Adicionar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnFechar}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={styles.btnTexto}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(249, 245, 255, 0.85)'
  },
  header: {
    backgroundColor: 'rgba(179, 17, 122, 0.9)',
    padding: 20,
    borderBottomWidth: 4,
    borderBottomColor: '#8a0d5c'
  },
  titulo: {
    fontSize: 28,
    color: 'white',
    textAlign: 'center',
    fontFamily: 'Brush Script MT'
  },
  btnOrdenar: {
    backgroundColor: '#b388ff',
    margin: 15,
    padding: 10,
    borderRadius: 25,
    alignItems: 'center'
  },
  btnTexto: {
    color: 'white',
    fontWeight: 'bold'
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 5,
    borderLeftColor: '#b388ff',
    marginBottom: 10
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#d9c3ff',
    paddingBottom: 5,
    marginBottom: 5
  },
  autor: {
    color: '#b3117a',
    fontWeight: 'bold'
  },
  data: {
    fontSize: 12,
    color: '#6a4b8b'
  },
  mensagem: {
    color: '#3a1c5e'
  },
  btnAdicionar: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#b3117a',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalConteudo: {
    backgroundColor: 'white',
    borderRadius: 10,
    width: '90%',
    padding: 20
  },
  modalTitulo: {
    fontSize: 24,
    color: '#b3117a',
    textAlign: 'center',
    marginBottom: 15,
    fontFamily: 'Brush Script MT'
  },
  input: {
    borderWidth: 1,
    borderColor: '#d9c3ff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10
  },
  btnEnviar: {
    backgroundColor: '#b3117a',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 10
  },
  btnFechar: {
    backgroundColor: '#8a0d5c',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center'
  }
});
