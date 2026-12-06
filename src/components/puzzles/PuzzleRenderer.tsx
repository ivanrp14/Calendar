import { TrappedCarPuzzleView } from './TrappedCarPuzzleView';
import { GrandmaSafePuzzleView } from './GrandmaSafePuzzleView';
import { RoadTripPuzzleView } from './RoadTripPuzzleView';
import type { Puzzle } from '../../types';
import { ChoosePuzzleView } from './ChoosePuzzleView';
import { CipherPuzzleView } from './CipherPuzzleView';
import { MapPuzzleView } from './MapPuzzleView';
import { MatchPuzzleView } from './MatchPuzzleView';
import { OrderPuzzleView } from './OrderPuzzleView';
import { TreePuzzleView } from './TreePuzzleView';
import { WordSearchPuzzleView } from './WordSearchPuzzleView';
import { DifferencesPuzzleView } from './DifferencesPuzzleView';
import { HangmanPuzzleView } from './HangmanPuzzleView';
import { MenuPuzzleView } from './MenuPuzzleView';
import { RoundsPuzzleView } from './RoundsPuzzleView';
import { TilesPuzzleView } from './TilesPuzzleView';
import { MemoryPuzzleView } from './MemoryPuzzleView';
import { RecallPuzzleView } from './RecallPuzzleView';
import { ChatPuzzleView } from './ChatPuzzleView';
import { PackingPuzzleView } from './PackingPuzzleView';
import { AlbumPuzzleView } from './AlbumPuzzleView';
import { MysteryPuzzleView } from './MysteryPuzzleView';
import { RiverPuzzleView } from './RiverPuzzleView';
import { ToothbrushPuzzleView } from './ToothbrushPuzzleView';
import { MadridBarPuzzleView } from './MadridBarPuzzleView';
import { PetHotelPuzzleView } from './PetHotelPuzzleView';
import { VeniceRoutePuzzleView } from './VeniceRoutePuzzleView';
import { FirstDatePuzzleView } from './FirstDatePuzzleView';
import { UmbrellasPuzzleView } from './UmbrellasPuzzleView';
import { CinemaPuzzleView, PistachioPuzzleView, WindowLetterPuzzleView } from './LateThreePuzzleViews';
import { SupplyPackingPuzzleView } from './SupplyPackingPuzzleView';
import { PetAgesPuzzleView } from './PetAgesPuzzleView';
import { CouchTracksPuzzleView } from './CouchTracksPuzzleView';
import { ChristmasTreePuzzleView } from './ChristmasTreePuzzleView';

interface Props {
  puzzle: Puzzle;
  /** semilla estable para mezclar (p. ej. el número de casilla) */
  seed: number;
  onSolved: () => void;
}

/** Elige el componente según `puzzle.type`. Añadir una mecánica = un caso nuevo aquí. */
export function PuzzleRenderer({ puzzle, seed, onSolved }: Props) {
  switch (puzzle.type) {
    case 'trapped-car':
      return <TrappedCarPuzzleView onSolved={onSolved} />;
    case 'grandma-safe':
      return <GrandmaSafePuzzleView onSolved={onSolved} />;
    case 'road-trip':
      return <RoadTripPuzzleView onSolved={onSolved} />;
    case 'christmas-tree':
      return <ChristmasTreePuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'couch-stairs':
      return <CouchTracksPuzzleView onSolved={onSolved} />;
    case 'pet-ages':
      return <PetAgesPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'supply-packing':
      return <SupplyPackingPuzzleView onSolved={onSolved} />;
    case 'pistachio':
      return <PistachioPuzzleView onSolved={onSolved} />;
    case 'cinema-seats':
      return <CinemaPuzzleView onSolved={onSolved} />;
    case 'window-letter':
      return <WindowLetterPuzzleView onSolved={onSolved} />;
    case 'umbrellas':
      return <UmbrellasPuzzleView onSolved={onSolved} />;
    case 'first-date':
      return <FirstDatePuzzleView onSolved={onSolved} />;
    case 'venice-route':
      return <VeniceRoutePuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'pet-hotel':
      return <PetHotelPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'madrid-bar':
      return <MadridBarPuzzleView onSolved={onSolved} />;
    case 'toothbrush':
      return <ToothbrushPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'river':
      return <RiverPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'mystery':
      return <MysteryPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'album':
      return <AlbumPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'packing':
      return <PackingPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'chat':
      return <ChatPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'quiz':
    case 'text-rounds':
      return <RoundsPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'tiles':
      return <TilesPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'memory':
      return <MemoryPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'recall':
      return <RecallPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'choose':
      return <ChoosePuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'hangman':
      return <HangmanPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'menu':
      return <MenuPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'photo-map':
      return <MapPuzzleView
        puzzle={{
          type: 'map',
          prompt: puzzle.prompt,
          targets: puzzle.targets.map((target) => ({
            id: target.id, question: puzzle.prompt, photo: target.photo,
            lat: target.location?.lat ?? 0, lng: target.location?.lng ?? 0,
            radiusKm: target.location?.radiusKm ?? 1,
            label: target.location?.label ?? '',
          })),
        }}
        pendingCoordinates={puzzle.targets.filter((target) => !target.location).map((target) => target.id)}
        onSolved={onSolved}
      />;
    case 'order':
      return <OrderPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'match':
      return <MatchPuzzleView puzzle={puzzle} seed={seed} onSolved={onSolved} />;
    case 'word-search':
      return <WordSearchPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'differences':
      return <DifferencesPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'cipher':
      return <CipherPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'tree':
      return <TreePuzzleView puzzle={puzzle} onSolved={onSolved} />;
    case 'map':
      return <MapPuzzleView puzzle={puzzle} onSolved={onSolved} />;
    default: {
      const unreachable: never = puzzle;
      return unreachable;
    }
  }
}
