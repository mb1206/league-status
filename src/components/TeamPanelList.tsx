import { Fragment } from "react";
import { TeamPanel } from "./TeamPanel";
import type { FollowedTeam } from "../hooks/useFollowedTeams";
import { byInSeasonFirst } from "../hooks/useInSeasonLeagues";
import { getLeagueModule, leagueRank } from "../leagues/registry";

interface TeamPanelListProps {
  teams: FollowedTeam[];
  activeLeague?: string | null;
  inSeasonLeagues?: Set<string>;
  onRemove: (team: FollowedTeam) => void;
  onToggleMute?: (team: FollowedTeam) => void;
}

export function TeamPanelList({
  teams,
  activeLeague = null,
  inSeasonLeagues = new Set(),
  onRemove,
  onToggleMute,
}: TeamPanelListProps) {
  if (teams.length === 0) {
    return <p className="empty-state">No teams yet — add a team to get started.</p>;
  }
  // Only apply the filter when the active league is actually followed; a stale
  // filter (e.g. after removing that sport's last team) falls back to showing all.
  const visible =
    activeLeague !== null && teams.some((t) => t.leagueId === activeLeague)
      ? teams.filter((t) => t.leagueId === activeLeague)
      : teams;
  // Active teams keep the in-season float + league grouping. Muted teams are
  // parked last, flat, under a MUTED header — overriding the in-season float.
  const bySeason = byInSeasonFirst<FollowedTeam>(inSeasonLeagues, (t) => t.leagueId);
  const active = visible
    .filter((t) => !t.muted)
    .sort((a, b) => bySeason(a, b) || leagueRank(a.leagueId) - leagueRank(b.leagueId));
  const muted = visible.filter((t) => t.muted);

  return (
    <div className="team-panel-list">
      {active.map((t, i) => {
        const startsGroup = i === 0 || active[i - 1].leagueId !== t.leagueId;
        const config = getLeagueModule(t.leagueId).config;
        return (
          <Fragment key={`${t.leagueId}:${t.teamId}`}>
            {startsGroup && (
              <h3 className="team-group-header">
                <span aria-hidden>{config.icon}</span> {config.displayName}
              </h3>
            )}
            <TeamPanel team={t} onRemove={onRemove} onToggleMute={onToggleMute} />
          </Fragment>
        );
      })}
      {muted.length > 0 && (
        <>
          <h3 className="muted-section-header">MUTED</h3>
          {muted.map((t) => (
            <TeamPanel
              key={`${t.leagueId}:${t.teamId}`}
              team={t}
              onRemove={onRemove}
              onToggleMute={onToggleMute}
            />
          ))}
        </>
      )}
    </div>
  );
}
