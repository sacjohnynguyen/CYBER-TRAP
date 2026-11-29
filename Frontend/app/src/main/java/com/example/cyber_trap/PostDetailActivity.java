package com.example.cyber_trap;

import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.UUID;

public class PostDetailActivity extends AppCompatActivity {

    private Post currentPost;
    private CommentAdapter commentAdapter;
    private TextView tvDetailCommentCount, tvEmptyComments, tvReplyingTo;
    private LinearLayout layoutReplyingBanner;
    private EditText etCommentInput;

    private Comment replyingTarget = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_post_detail);

        int postPosition = getIntent().getIntExtra("POST_POSITION", -1);
        if (postPosition < 0 || postPosition >= NewsFeedActivity.allPosts.size()) {
            finish();
            return;
        }
        currentPost = NewsFeedActivity.allPosts.get(postPosition);
        if (currentPost.comments == null) {
            currentPost.comments = new ArrayList<>();
        }

        findViewById(R.id.btnCloseDetail).setOnClickListener(v -> finish());

        TextView tvDetailAvatar = findViewById(R.id.tvDetailAvatar);
        TextView tvDetailAuthor = findViewById(R.id.tvDetailAuthor);
        TextView tvDetailTime = findViewById(R.id.tvDetailTime);
        TextView tvDetailTag = findViewById(R.id.tvDetailTag);
        TextView tvDetailTitle = findViewById(R.id.tvDetailTitle);
        TextView tvDetailContent = findViewById(R.id.tvDetailContent);
        GridLayout gridDetailImages = findViewById(R.id.gridDetailImages);

        tvDetailCommentCount = findViewById(R.id.tvDetailCommentCount);
        tvEmptyComments = findViewById(R.id.tvEmptyComments);
        layoutReplyingBanner = findViewById(R.id.layoutReplyingBanner);
        tvReplyingTo = findViewById(R.id.tvReplyingTo);
        etCommentInput = findViewById(R.id.etCommentInput);

        String privacyText = (currentPost.privacy != null && !currentPost.privacy.isEmpty()) ? currentPost.privacy : "Công khai";
        tvDetailAvatar.setText(currentPost.authorInitials);
        tvDetailAuthor.setText(currentPost.authorName);
        tvDetailTime.setText(currentPost.timeAgo + " · " + privacyText);
        tvDetailTag.setText(currentPost.tag);
        tvDetailTitle.setText(currentPost.title);
        tvDetailContent.setText(currentPost.content);

        if (currentPost.imageUris != null && !currentPost.imageUris.isEmpty()) {
            gridDetailImages.setVisibility(View.VISIBLE);
            gridDetailImages.removeAllViews();

            int heightPx = (int) (170 * getResources().getDisplayMetrics().density);
            int marginPx = (int) (4 * getResources().getDisplayMetrics().density);

            for (Uri uri : currentPost.imageUris) {
                try {
                    ImageView iv = new ImageView(this);
                    GridLayout.LayoutParams params = new GridLayout.LayoutParams();
                    params.width = 0;
                    params.height = heightPx;
                    params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
                    params.setMargins(marginPx, marginPx, marginPx, marginPx);
                    iv.setLayoutParams(params);
                    iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
                    iv.setImageURI(uri);
                    gridDetailImages.addView(iv);
                } catch (Exception ignored) {
                }
            }
        }

        RecyclerView rvComments = findViewById(R.id.rvComments);
        rvComments.setLayoutManager(new LinearLayoutManager(this));
        commentAdapter = new CommentAdapter(this, currentPost.comments, comment -> {
            replyingTarget = comment;
            layoutReplyingBanner.setVisibility(View.VISIBLE);
            tvReplyingTo.setText("Đang trả lời " + comment.authorName);
            etCommentInput.requestFocus();
        });
        rvComments.setAdapter(commentAdapter);

        findViewById(R.id.btnCancelReply).setOnClickListener(v -> clearReplyTarget());

        findViewById(R.id.btnSendComment).setOnClickListener(v -> {
            String text = etCommentInput.getText().toString().trim();
            if (text.isEmpty()) {
                Toast.makeText(this, "Vui lòng nhập bình luận", Toast.LENGTH_SHORT).show();
                return;
            }

            int pId = 0;
            try { pId = Integer.parseInt(currentPost.id); } catch (Exception ignored) {}

            String loggedUser = UserUtils.getLoggedUsername(this);
            String token = "Bearer " + UserUtils.getAuthToken(this);

            java.util.Map<String, Object> body = new java.util.HashMap<>();
            body.put("content", text);
            body.put("authorName", loggedUser);
            if (replyingTarget != null) {
                body.put("parentCommentId", replyingTarget.id);
            }

            RetrofitClient.getApiService().createPostComment(token, pId, body).enqueue(new retrofit2.Callback<java.util.Map<String, Object>>() {
                @Override
                public void onResponse(retrofit2.Call<java.util.Map<String, Object>> call, retrofit2.Response<java.util.Map<String, Object>> response) {
                    if (response.isSuccessful()) {
                        Toast.makeText(PostDetailActivity.this, "Đã gửi bình luận thành công!", Toast.LENGTH_SHORT).show();
                        fetchCommentsFromBackend();
                    }
                }

                @Override
                public void onFailure(retrofit2.Call<java.util.Map<String, Object>> call, Throwable t) {
                    Toast.makeText(PostDetailActivity.this, "Lỗi gửi bình luận!", Toast.LENGTH_SHORT).show();
                }
            });

            // Thêm thông báo tương tác mới cho tác giả bài viết
            String loggedInitials = UserUtils.getInitials(loggedUser);
            NotificationItem notif = new NotificationItem(
                    UUID.randomUUID().toString(),
                    loggedUser,
                    loggedInitials,
                    "COMMENT",
                    currentPost.title,
                    postPosition,
                    "Vừa xong",
                    false
            );
            String targetAuthor = (currentPost.authorName != null && !currentPost.authorName.trim().isEmpty()) ? currentPost.authorName : loggedUser;
            NotificationManager.addNotificationForUser(this, targetAuthor, notif);

            etCommentInput.setText("");
            clearReplyTarget();
        });

        updateCommentHeader();
        fetchCommentsFromBackend();
    }

    private void fetchCommentsFromBackend() {
        int pId = 0;
        try { pId = Integer.parseInt(currentPost.id); } catch (Exception ignored) {}
        if (pId <= 0) return;

        RetrofitClient.getApiService().getPostComments(pId).enqueue(new retrofit2.Callback<java.util.Map<String, Object>>() {
            @Override
            public void onResponse(retrofit2.Call<java.util.Map<String, Object>> call, retrofit2.Response<java.util.Map<String, Object>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    try {
                        java.util.List<java.util.Map<String, Object>> list = (java.util.List<java.util.Map<String, Object>>) response.body().get("data");
                        if (list != null) {
                            currentPost.comments.clear();
                            for (java.util.Map<String, Object> map : list) {
                                double cId = map.get("commentId") != null ? ((Number) map.get("commentId")).doubleValue() : 0;
                                String cIdStr = String.valueOf((int) cId);
                                String authorName = map.get("authorName") != null ? String.valueOf(map.get("authorName")) : "Thành viên";
                                String content = map.get("content") != null ? String.valueOf(map.get("content")) : "";
                                String parentCommentId = map.get("parentCommentId") != null ? String.valueOf(map.get("parentCommentId")) : null;

                                Comment comment = new Comment(
                                        cIdStr,
                                        parentCommentId,
                                        authorName,
                                        UserUtils.getInitials(authorName),
                                        "Vừa xong",
                                        content,
                                        parentCommentId != null
                                );
                                currentPost.comments.add(comment);
                            }
                            currentPost.commentCount = currentPost.comments.size();
                            if (commentAdapter != null) commentAdapter.notifyDataSetChanged();
                            updateCommentHeader();
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<java.util.Map<String, Object>> call, Throwable t) {}
        });
    }

    private int findInsertIndexForReply(String parentId) {
        int lastIndex = currentPost.comments.size();
        boolean foundParent = false;
        for (int i = 0; i < currentPost.comments.size(); i++) {
            Comment c = currentPost.comments.get(i);
            if (parentId.equals(c.id) || parentId.equals(c.parentId)) {
                foundParent = true;
                lastIndex = i + 1;
            } else if (foundParent) {
                break;
            }
        }
        return lastIndex;
    }

    private void clearReplyTarget() {
        replyingTarget = null;
        layoutReplyingBanner.setVisibility(View.GONE);
    }

    private void updateCommentHeader() {
        int count = currentPost.comments.size();
        tvDetailCommentCount.setText(count + " bình luận");
        tvEmptyComments.setVisibility(count == 0 ? View.VISIBLE : View.GONE);
    }
}