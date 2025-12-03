// src/screens/TodosScreen.tsx
import React, { useEffect, useMemo, useState, JSX } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert
} from "react-native";
import { api } from "../api/client";
import type { Todo } from "../api/types";

const BG = "#0f1420";
const FG = "#e8eaed";
const ACC = "#4c9aff";

export default function TodosScreen(): JSX.Element {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");

  async function load() {
    setLoading(true);
    try {
      const data = await api.listTodos();
      setTodos(data);
    } catch (e) {
      Alert.alert("Błąd", (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onCreate() {
    if (!title.trim()) return;
    setCreating(true);
    try {
      const created = await api.createTodo({
        title: title.trim(),
        done: false
      });
      // optimistic update (lista sortowana desc po id)
      setTodos(prev => [created, ...prev]);
      setTitle("");
    } catch (e) {
      Alert.alert("Błąd", (e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  async function onToggle(item: Todo) {
    try {
      const updated = await api.updateTodo(item.id, { done: !item.done });
      setTodos(prev => prev.map(t => (t.id === item.id ? updated : t)));
    } catch (e) {
      Alert.alert("Błąd", (e as Error).message);
    }
  }

  async function onDelete(item: Todo) {
    try {
      await api.deleteTodo(item.id);
      setTodos(prev => prev.filter(t => t.id !== item.id));
    } catch (e) {
      Alert.alert("Błąd", (e as Error).message);
    }
  }

  const empty = useMemo(
    () => !loading && todos.length === 0,
    [loading, todos.length]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todos (json-server)</Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Nowe zadanie..."
          placeholderTextColor="#a0a7b3"
          value={title}
          onChangeText={setTitle}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={onCreate}
          disabled={creating}
        >
          <Text style={styles.btnText}>{creating ? "..." : "Dodaj"}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={ACC}
          style={{ marginTop: 20 }}
        />
      ) : empty ? (
        <Text style={{ color: FG, opacity: 0.8, marginTop: 16 }}>
          Brak zadań
        </Text>
      ) : (
        <FlatList
          data={todos}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{ paddingVertical: 12 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={[styles.item, item.done && styles.itemDone]}>
              <Text
                style={[
                  styles.itemText,
                  item.done && styles.itemTextDone
                ]}
              >
                {item.title}
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  style={[styles.smallBtn, styles.toggle]}
                  onPress={() => onToggle(item)}
                >
                  <Text style={styles.smallBtnText}>
                    {item.done ? "UNDO" : "DONE"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, styles.danger]}
                  onPress={() => onDelete(item)}
                >
                  <Text style={styles.smallBtnText}>DEL</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, padding: 20, paddingTop: 32 },
  title: {
    color: FG,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12
  },
  row: { flexDirection: "row", gap: 10, marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#2a2f36",
    backgroundColor: "#171b21",
    color: FG,
    paddingHorizontal: 12,
    borderRadius: 10
  },
  btn: {
    backgroundColor: ACC,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 10
  },
  btnText: { color: "#0b0e13", fontWeight: "700" },
  item: {
    backgroundColor: "#162033",
    borderWidth: 1,
    borderColor: "#253250",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  itemDone: { opacity: 0.7 },
  itemText: { color: FG, fontSize: 16 },
  itemTextDone: { textDecorationLine: "line-through", opacity: 0.8 },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  smallBtnText: { color: "#0b0e13", fontWeight: "700" },
  toggle: { backgroundColor: "#8dd47f" },
  danger: { backgroundColor: "#ff7676" }
});
