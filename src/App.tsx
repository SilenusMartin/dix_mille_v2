/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {HomeScreen} from './components/HomeScreen';
import {GameStateProvider} from './models/gameState';

export default function App() {
  return (
    <GameStateProvider>
      <HomeScreen />
    </GameStateProvider>
  );
}
