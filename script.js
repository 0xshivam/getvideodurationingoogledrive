function getAllCourseDurations() {
  const parentFolderId = "your_folder_id_of_google_drive";

  const parentFolder = DriveApp.getFolderById(parentFolderId);
  const courseFolders = parentFolder.getFolders();

  let grandTotalMillis = 0;
  let grandTotalVideos = 0;

  while (courseFolders.hasNext()) {
    const courseFolder = courseFolders.next();

    const result = scanFolder(courseFolder);

    grandTotalMillis += result.duration;
    grandTotalVideos += result.videos;

    const hours = Math.floor(result.duration / 1000 / 3600);
    const minutes = Math.floor((result.duration / 1000 % 3600) / 60);

    Logger.log(
      `${courseFolder.getName()} | ${result.videos} videos | ${hours}h ${minutes}m`
    );
  }

  Logger.log("--------------------------------");

  const totalHours = Math.floor(grandTotalMillis / 1000 / 3600);
  const totalMinutes = Math.floor((grandTotalMillis / 1000 % 3600) / 60);

  Logger.log(
    `TOTAL | ${grandTotalVideos} videos | ${totalHours}h ${totalMinutes}m`
  );
}

function scanFolder(folder) {
  let totalDuration = 0;
  let totalVideos = 0;

  const files = folder.getFiles();

  while (files.hasNext()) {
    const file = files.next();

    if (file.getMimeType().startsWith("video/")) {
      try {
        const metadata = Drive.Files.get(file.getId(), {
          fields: "videoMediaMetadata"
        });

        if (
          metadata.videoMediaMetadata &&
          metadata.videoMediaMetadata.durationMillis
        ) {
          totalDuration += Number(
            metadata.videoMediaMetadata.durationMillis
          );
          totalVideos++;
        }
      } catch (e) {}
    }
  }

  const subfolders = folder.getFolders();

  while (subfolders.hasNext()) {
    const subfolder = subfolders.next();

    const result = scanFolder(subfolder);

    totalDuration += result.duration;
    totalVideos += result.videos;
  }

  return {
    duration: totalDuration,
    videos: totalVideos
  };
}
