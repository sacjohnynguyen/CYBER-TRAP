package com.example.cyber_trap;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class ScanResponse {

    @SerializedName(value = "isScam", alternate = {"is_scam", "isSuspicious"})
    private boolean isScam;

    @SerializedName(value = "riskLevel", alternate = {"risk_level"})
    private String riskLevel;   // "CRITICAL", "HIGH", "MEDIUM", "LOW"

    @SerializedName(value = "score", alternate = {"riskScore", "ruleScore", "final_score", "rule_score"})
    private int riskScore;      // 0 - 100

    @SerializedName(value = "explanation", alternate = {"message"})
    private String message;

    @SerializedName("category")
    private String category;

    @SerializedName("totalReports")
    private int totalReports;

    @SerializedName(value = "details", alternate = {"reasons", "reasonList"})
    private List<String> details;

    @SerializedName("valid")
    private Boolean valid;

    @SerializedName("blacklistMatch")
    private Boolean blacklistMatch;

    @SerializedName("scanId")
    private Integer scanId;

    @SerializedName("inputType")
    private String inputType;

    @SerializedName("inputValue")
    private String inputValue;

    @SerializedName("normalizedEmail")
    private String normalizedEmail;

    @SerializedName("normalizedPhone")
    private String normalizedPhone;

    @SerializedName("normalizedUrl")
    private String normalizedUrl;

    @SerializedName("hostname")
    private String hostname;

    @SerializedName("protocol")
    private String protocol;

    @SerializedName(value = "subscriberStatusText", alternate = {"subscriber_status_text", "subscriber_status", "ownershipStatus"})
    private String subscriberStatusText;

    @SerializedName(value = "phoneType", alternate = {"phone_type"})
    private String phoneType;

    @SerializedName(value = "threatType", alternate = {"threat_type"})
    private String threatType;

    @SerializedName(value = "detectionSources", alternate = {"detection_sources", "sources"})
    private List<String> detectionSources;

    @SerializedName(value = "checkedAt", alternate = {"checked_at"})
    private String checkedAt;

    public ScanResponse() {
    }

    public boolean isScam() {
        return isScam;
    }

    public void setScam(boolean scam) {
        isScam = scam;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public int getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(int riskScore) {
        this.riskScore = riskScore;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public int getTotalReports() {
        return totalReports;
    }

    public void setTotalReports(int totalReports) {
        this.totalReports = totalReports;
    }

    public List<String> getDetails() {
        return details;
    }

    public void setDetails(List<String> details) {
        this.details = details;
    }

    public Boolean getBlacklistMatch() {
        return blacklistMatch;
    }

    public void setBlacklistMatch(Boolean blacklistMatch) {
        this.blacklistMatch = blacklistMatch;
    }

    public Integer getScanId() {
        return scanId;
    }

    public void setScanId(Integer scanId) {
        this.scanId = scanId;
    }

    public String getInputType() {
        return inputType;
    }

    public void setInputType(String inputType) {
        this.inputType = inputType;
    }

    public String getInputValue() {
        return inputValue;
    }

    public void setInputValue(String inputValue) {
        this.inputValue = inputValue;
    }

    public String getNormalizedEmail() {
        return normalizedEmail;
    }

    public void setNormalizedEmail(String normalizedEmail) {
        this.normalizedEmail = normalizedEmail;
    }

    public String getNormalizedPhone() {
        return normalizedPhone;
    }

    public void setNormalizedPhone(String normalizedPhone) {
        this.normalizedPhone = normalizedPhone;
    }

    public String getNormalizedUrl() {
        return normalizedUrl;
    }

    public void setNormalizedUrl(String normalizedUrl) {
        this.normalizedUrl = normalizedUrl;
    }

    public String getHostname() {
        return hostname;
    }

    public void setHostname(String hostname) {
        this.hostname = hostname;
    }

    public String getProtocol() {
        return protocol;
    }

    public void setProtocol(String protocol) {
        this.protocol = protocol;
    }

    public String getSubscriberStatusText() {
        return subscriberStatusText != null ? subscriberStatusText : "Chưa xác minh được thông tin chính chủ";
    }

    public void setSubscriberStatusText(String subscriberStatusText) {
        this.subscriberStatusText = subscriberStatusText;
    }

    public String getPhoneType() {
        return phoneType != null ? phoneType : "Mobile";
    }

    public void setPhoneType(String phoneType) {
        this.phoneType = phoneType;
    }

    public String getThreatType() {
        return threatType != null ? threatType : "UNKNOWN";
    }

    public void setThreatType(String threatType) {
        this.threatType = threatType;
    }

    public List<String> getDetectionSources() {
        return detectionSources;
    }

    public void setDetectionSources(List<String> detectionSources) {
        this.detectionSources = detectionSources;
    }

    public String getCheckedAt() {
        return checkedAt;
    }

    public void setCheckedAt(String checkedAt) {
        this.checkedAt = checkedAt;
    }

    public boolean isValid() {
        return Boolean.TRUE.equals(valid);
    }

    public void setValid(Boolean valid) {
        this.valid = valid;
    }
}
