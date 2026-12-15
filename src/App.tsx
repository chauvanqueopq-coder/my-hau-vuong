import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { TopHud } from './components/TopHud';
import { BottomNav } from './components/BottomNav';
import { LoginScreen } from './screens/LoginScreen';
import { CreateCharacterScreen } from './screens/CreateCharacterScreen';
import { HomeScreen } from './screens/HomeScreen';
import { FormationScreen } from './screens/FormationScreen';
import { HeroesScreen } from './screens/HeroesScreen';
import { EquipScreen } from './screens/EquipScreen';
import { ShopScreen } from './screens/ShopScreen';
import { TempleScreen, TasksScreen } from './screens/TempleAndTasksScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { LiudaoScreen } from './screens/LiudaoScreen';
import { ArenaScreen } from './screens/ArenaScreen';
import { AdventureScreen } from './screens/AdventureScreen';
import { DuobaoScreen } from './screens/DuobaoScreen';
import { IntroComicScreen } from './screens/IntroComicScreen';
import { BattleScreen } from './screens/BattleScreen';
import { GuildScreen, PowerSystemsScreen } from './screens/GuildAndPowerScreen';
import { GmToolOverlay } from './components/GmToolModal';

const GameRouter: React.FC = () => {
  const { screen, toast } = useGame();
  const showChrome = screen !== 'login' && screen !== 'create' && screen !== 'intro' && screen !== 'battle';

  return (
    <div className="viewport-shell">
      <div className="game-stage">
        {toast && <div className="mhv-toast">{toast}</div>}
        <GmToolOverlay />
        {showChrome && <TopHud />}
        <div className="screen-body">
          {screen === 'login' && <LoginScreen />}
          {screen === 'create' && <CreateCharacterScreen />}
          {screen === 'intro' && <IntroComicScreen />}
          {screen === 'home' && <HomeScreen />}
          {screen === 'formation' && <FormationScreen />}
          {screen === 'heroes' && <HeroesScreen />}
          {screen === 'equip' && <EquipScreen />}
          {screen === 'shop' && <ShopScreen />}
          {screen === 'temple' && <TempleScreen />}
          {screen === 'tasks' && <TasksScreen />}
          {screen === 'campaign' && <CampaignScreen />}
          {screen === 'liudao' && <LiudaoScreen />}
          {screen === 'arena' && <ArenaScreen />}
          {screen === 'adventure' && <AdventureScreen />}
          {screen === 'duobao' && <DuobaoScreen />}
          {screen === 'guild' && <GuildScreen />}
          {screen === 'power' && <PowerSystemsScreen />}
          {screen === 'battle' && <BattleScreen />}
        </div>
        {showChrome && <BottomNav />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}
