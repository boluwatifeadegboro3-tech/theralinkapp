import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Filter, Heart, ArrowLeft } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { TherapistCard, TherapistFilters } from '@/components/marketplace';
import { useTherapistMarketplace } from '@/hooks/useTherapistMarketplace';
import { PageLoader } from '@/components/ui/page-loader';

export default function TherapistMarketplace() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200]);
  const [showFilters, setShowFilters] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const { therapists, loading, error, refreshData } = useTherapistMarketplace({
    searchQuery,
    specialties: selectedSpecialties,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    enabled: hasSearched,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleSearch = () => {
    setHasSearched(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setHasSearched(true);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <PageLoader variant="cards" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2">
              <TheralinkLogo size="lg" />
              <span className="text-xl font-bold text-foreground">THERALINK</span>
            </Link>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Find a Therapist
            </Badge>
          </div>
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Find Your Therapist</h1>
          <p className="text-muted-foreground mb-6">
            Connect with licensed professionals who specialize in your areas of focus.
          </p>

          <div className="flex gap-4 flex-col sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or specialty..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <Button onClick={handleSearch} className="gap-2">
              <Search className="h-4 w-4" />
              Search
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
              {selectedSpecialties.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {selectedSpecialties.length}
                </Badge>
              )}
            </Button>
          </div>

          {showFilters && (
            <TherapistFilters
              selectedSpecialties={selectedSpecialties}
              onSpecialtiesChange={setSelectedSpecialties}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              onClose={() => setShowFilters(false)}
            />
          )}
        </div>

        {/* Results */}
        {!hasSearched ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">Search for a Therapist</h3>
              <p className="text-muted-foreground">
                Enter a name or specialty and click Search to find therapists.
              </p>
            </CardContent>
          </Card>
        ) : loading ? (
          <PageLoader variant="cards" />
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-destructive">{error}</p>
              <Button variant="outline" onClick={refreshData} className="mt-4">
                Try Again
              </Button>
            </CardContent>
          </Card>
        ) : therapists.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No Therapists Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedSpecialties.length > 0
                  ? 'Try adjusting your search or filters.'
                  : 'No therapists are currently available.'}
              </p>
              {(searchQuery || selectedSpecialties.length > 0) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSpecialties([]);
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {therapists.map((therapist) => (
              <TherapistCard
                key={therapist.id}
                therapist={therapist}
                onClick={() => navigate(`/therapists/${therapist.id}`)}
              />
            ))}
          </div>
        )}
      </main>

      <MobileBottomNav />
    </div>
  );
}
