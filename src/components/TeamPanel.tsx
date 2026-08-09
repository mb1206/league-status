import { useState } from "react";
import { Banner } from "./Banner";
import { GameList } from "./GameList";
import { LinkIcons } from "./LinkIcons";
import { SeasonGamesModal } from "./SeasonGamesModal";
import { ConfirmDialog } from "./ConfirmDialog";
import type { LinkChip } from "./LinkIcons";
import { useTeamStatus } from "../hooks/useTeamStatus";
import { useLeagueStandings } from "../hooks/useLeagueStandings";
import { selectGames } from "../leagues/baseDerivations";
import { findDivision } from "../leagues/divisions";
import { espnTeamUrl, seasonYear, youtubeTeamHighlightsUrl } from "../leagues/externalLinks";
import type { FollowedTeam } from "../hooks/useFollowedTeams";

const PAST_GAMES = 3;
const UPCOMING_GAMES = 6;

interface TeamPanelProps {
  team: FollowedTeam;
  onRemove: (team: FollowedTeam) => void;
  onToggleMute?: (team: FollowedTeam) => void;
}

export function TeamPanel({ team, onRemove, onToggleMute }: TeamPanelProps) {
  const query = useTeamStatus(team);
  const standings = useLeagueStandings(team.leagueId);
  const [homeOnly, setHomeOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const teamId = query.data?.team.id;
  const division =
    standings.data && teamId ? findDivision(standings.data, teamId) : undefined;

  return (
    <section
      className={`team-panel${team.muted ? " muted" : ""}`}
      id={`team-${team.leagueId}-${team.teamId}`}
    >
      {query.isLoading && (
        <div className="panel-skeleton" data-testid="panel-skeleton">
          Loading team…
        </div>
      )}

      {query.isError && (
        <div className="panel-error">
          <p>Couldn't load this team.</p>
          <button onClick={() => query.refetch()}>Retry</button>
          <button onClick={() => onRemove(team)}>Remove</button>
        </div>
      )}

      {query.isSuccess && query.data && (
        <>
          <div className="panel-header">
            <Banner
              icon={query.data.league.icon}
              logoUrl={query.data.team.logoUrl}
              hasPlayoffs={query.data.league.hasPlayoffs}
              teamName={query.data.team.name}
              division={division}
              currentTeamId={query.data.team.id}
              seasonStatus={query.data.seasonStatus}
              standing={query.data.standing}
              links={
                <LinkIcons
                  className="team-links"
                  links={[
                    {
                      kind: "espn",
                      href: espnTeamUrl(query.data.team, query.data.league),
                      label: `${query.data.team.name} on ESPN`,
                    },
                    {
                      kind: "youtube",
                      href: youtubeTeamHighlightsUrl(
                        query.data.team,
                        seasonYear(query.data.pastGames, new Date()),
                      ),
                      label: `${query.data.team.name} season highlights on YouTube`,
                    },
                  ] satisfies LinkChip[]}
                />
              }
            />
            <div className="panel-actions">
              <button
                type="button"
                className="panel-action-btn"
                aria-pressed={!!team.muted}
                aria-label={`${team.muted ? "Unmute" : "Mute"} ${query.data.team.name}`}
                onClick={() => onToggleMute?.(team)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  {team.muted && <line x1="3" y1="3" x2="21" y2="21" />}
                </svg>
              </button>
              <button
                type="button"
                className="panel-action-btn"
                aria-label={`Remove ${query.data.team.name}`}
                onClick={() => setConfirmRemove(true)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18" />
                  <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                  <path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
          <div className="panel-games">
            <GameList
              title="Past"
              team={query.data.team}
              games={selectGames(query.data.pastGames, {
                homeOnly,
                limit: PAST_GAMES,
              })}
              action={
                <button className="view-all" onClick={() => setShowAll(true)}>
                  View all
                </button>
              }
            />
            <div className="panel-divider" aria-hidden />
            <GameList
              title="Upcoming"
              showTime
              twoColumn
              team={query.data.team}
              league={query.data.league}
              games={selectGames(query.data.upcomingGames, {
                homeOnly,
                limit: UPCOMING_GAMES,
              })}
              action={
                <label className="home-only-toggle">
                  <span className="switch">
                    <input
                      type="checkbox"
                      checked={homeOnly}
                      onChange={(e) => setHomeOnly(e.target.checked)}
                    />
                    <span className="switch-slider" aria-hidden />
                  </span>
                  Home only
                </label>
              }
            />
          </div>
          {showAll && (
            <SeasonGamesModal
              team={query.data.team}
              league={query.data.league}
              pastGames={query.data.pastGames}
              upcomingGames={query.data.upcomingGames}
              onClose={() => setShowAll(false)}
            />
          )}
          {confirmRemove && (
            <ConfirmDialog
              message={`Are you sure you want to remove ${query.data.team.name} from your roster?`}
              onConfirm={() => {
                setConfirmRemove(false);
                onRemove(team);
              }}
              onCancel={() => setConfirmRemove(false)}
            />
          )}
        </>
      )}
    </section>
  );
}
