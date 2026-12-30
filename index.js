// The smallest Expo app that shows the two problems: three buttons and a log.
import { registerRootComponent } from 'expo';
import * as SQLite from 'expo-sqlite';
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

let database = null;

async function open() {
  database = await SQLite.openDatabaseAsync('test.db');
  await database.execAsync('CREATE TABLE IF NOT EXISTS visits (at TEXT)');
  await database.runAsync('INSERT INTO visits VALUES (?)', new Date().toISOString());
  const { rows } = await database.getFirstAsync('SELECT count(*) AS rows FROM visits');
  return `Opened. The database has ${rows} row(s).`;
}

async function close() {
  await database.closeAsync();
  return 'Closed.';
}

async function openTwo() {
  const [a, b] = await Promise.all([
    SQLite.openDatabaseAsync('a.db'),
    SQLite.openDatabaseAsync('b.db'),
  ]);
  const file = async (db) => (await db.getFirstAsync('PRAGMA database_list')).file;
  return `a.db is the file ${await file(a)}, and b.db is ${await file(b)}`;
}

function App() {
  const [log, setLog] = useState([]);
  const run = (action) => async () => {
    const line = await action().catch((error) => `ERROR: ${error.message}`);
    setLog((lines) => [...lines, line]);
  };
  return (
    <View style={{ padding: 24, gap: 12, maxWidth: 480 }}>
      <Button title="Open the database" onPress={run(open)} />
      <Button title="Close the database" onPress={run(close)} />
      <Button title="Open a.db and b.db at the same time" onPress={run(openTwo)} />
      <Text>{log.join('\n')}</Text>
    </View>
  );
}

// To call expo-sqlite from the browser's console, or from a test.
window.SQLite = SQLite;

registerRootComponent(App);
