<?php
/** @var \App\Model\Comment $comment */
/** @var \App\Model\Post[] $posts */
?>

<div class="form-group">
    <label for="post_id">Post</label>
    <select id="post_id" name="comment[post_id]">
        <?php foreach ($posts as $post): ?>
            <option value="<?= $post->getId() ?>"
                    <?= $comment->getPostId() === $post->getId() ? 'selected' : '' ?>>
                <?= htmlspecialchars($post->getSubject()) ?>
            </option>
        <?php endforeach; ?>
    </select>
</div>

<div class="form-group">
    <label for="author">Author</label>
    <input type="text"
           id="author"
           name="comment[author]"
           value="<?= htmlspecialchars((string) $comment->getAuthor()) ?>">
</div>

<div class="form-group">
    <label for="content">Content</label>
    <textarea id="content"
              name="comment[content]"><?= htmlspecialchars((string) $comment->getContent()) ?></textarea>
</div>

<div class="form-group">
    <input type="submit" value="Submit">
</div>
