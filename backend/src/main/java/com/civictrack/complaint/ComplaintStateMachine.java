package com.civictrack.complaint;

import com.civictrack.common.BadRequestException;
import com.civictrack.user.Role;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;

@Component
public class ComplaintStateMachine {

    private static final Map<ComplaintStatus, Set<ComplaintStatus>> ALLOWED_TRANSITIONS = Map.of(
            ComplaintStatus.SUBMITTED, Set.of(ComplaintStatus.UNDER_REVIEW, ComplaintStatus.ASSIGNED, ComplaintStatus.REJECTED),
            ComplaintStatus.UNDER_REVIEW, Set.of(ComplaintStatus.ASSIGNED, ComplaintStatus.REJECTED),
            ComplaintStatus.ASSIGNED, Set.of(ComplaintStatus.IN_PROGRESS, ComplaintStatus.REOPENED),
            ComplaintStatus.IN_PROGRESS, Set.of(ComplaintStatus.RESOLVED),
            ComplaintStatus.RESOLVED, Set.of(ComplaintStatus.CLOSED, ComplaintStatus.REOPENED),
            ComplaintStatus.CLOSED, Set.of(ComplaintStatus.REOPENED),
            ComplaintStatus.REOPENED, Set.of(ComplaintStatus.UNDER_REVIEW, ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS),
            ComplaintStatus.REJECTED, Set.of()
    );

    public void validateTransition(ComplaintStatus from, ComplaintStatus to, Role actorRole) {
        if (from == to) {
            throw new BadRequestException("Complaint is already in status " + to);
        }
        Set<ComplaintStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(from, Set.of());
        if (!allowed.contains(to)) {
            throw new BadRequestException("Invalid status transition from " + from + " to " + to);
        }

        if (actorRole == Role.CITIZEN) {
            if (to != ComplaintStatus.CLOSED && to != ComplaintStatus.REOPENED) {
                throw new BadRequestException("Citizens can only confirm resolution (CLOSED) or request REOPENED");
            }
        } else if (actorRole == Role.OFFICER) {
            if (to != ComplaintStatus.IN_PROGRESS && to != ComplaintStatus.RESOLVED && to != ComplaintStatus.UNDER_REVIEW) {
                throw new BadRequestException("Officers can only update status to UNDER_REVIEW, IN_PROGRESS, or RESOLVED");
            }
        }
    }
}
