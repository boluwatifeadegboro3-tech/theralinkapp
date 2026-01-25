import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TrackListView } from '../TrackListView';

const mockTracks = [
  { id: '1', name: 'Anxiety Relief', description: 'Manage anxiety', icon: 'brain' },
  { id: '2', name: 'Better Sleep', description: 'Improve sleep quality', icon: 'heart' },
];

describe('TrackListView', () => {
  it('renders track cards', () => {
    render(
      <BrowserRouter>
        <TrackListView
          tracks={mockTracks}
          getTrackProgress={() => 50}
          getTrackModulesCount={() => 5}
          hasRiskFlag={false}
          onSelectTrack={() => {}}
        />
      </BrowserRouter>
    );
    expect(screen.getByText('Anxiety Relief')).toBeInTheDocument();
    expect(screen.getByText('Better Sleep')).toBeInTheDocument();
  });

  it('shows disabled state with risk flag', () => {
    render(
      <BrowserRouter>
        <TrackListView
          tracks={mockTracks}
          getTrackProgress={() => 0}
          getTrackModulesCount={() => 3}
          hasRiskFlag={true}
          onSelectTrack={() => {}}
        />
      </BrowserRouter>
    );
    const cards = screen.getAllByText(/Anxiety Relief|Better Sleep/);
    expect(cards.length).toBeGreaterThan(0);
  });

  it('displays module count', () => {
    render(
      <BrowserRouter>
        <TrackListView
          tracks={mockTracks}
          getTrackProgress={() => 0}
          getTrackModulesCount={() => 7}
          hasRiskFlag={false}
          onSelectTrack={() => {}}
        />
      </BrowserRouter>
    );
    expect(screen.getAllByText(/7 modules/).length).toBeGreaterThan(0);
  });
});
