package com.clearpath.core.dto;

import com.clearpath.core.enums.CheckpointResult;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateCheckpointRequest {

    @NotNull
    private CheckpointResult result;

    private String  officerNote;
    private Integer clearingEtaMinutes;
}
