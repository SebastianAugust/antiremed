import Phaser from 'phaser';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/permanent-marker/400.css';
import { BootScene } from './scenes/BootScene';
import { KenalanScene } from './scenes/KenalanScene';
import { MenuScene } from './scenes/MenuScene';
import { MuatScene } from './scenes/MuatScene';
import { KelasScene } from './scenes/KelasScene';
import { PilihSkillScene } from './scenes/PilihSkillScene';
import { KetahuanScene } from './scenes/KetahuanScene';
import { HasilScene } from './scenes/HasilScene';
import { KhsScene } from './scenes/KhsScene';
import { PencapaianScene } from './scenes/PencapaianScene';
import { PengaturanScene } from './scenes/PengaturanScene';
import { PeringkatScene } from './scenes/PeringkatScene';
import { WARNA } from './config/tema';
import { PluginLayar, pasangLayar, skalaAwal } from './tampil/layar';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: WARNA.kertas,
  // kanvas dibuat sebesar piksel layar asli; koordinat di scene tetap 1280×720 (lihat tampil/layar.ts)
  scale: skalaAwal(),
  plugins: { scene: [{ key: 'PluginLayar', plugin: PluginLayar, mapping: 'layar' }] },
  input: { activePointers: 3 },
  scene: [
    BootScene, KenalanScene, MenuScene, PilihSkillScene, MuatScene, KelasScene, KetahuanScene, HasilScene,
    KhsScene, PencapaianScene, PengaturanScene, PeringkatScene,
  ],
});
pasangLayar(game);

// hook debug buat tes/screenshot otomatis (cuma di npm run dev)
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
